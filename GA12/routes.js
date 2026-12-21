// Presets name actual pistes in order. Only advance through downhill graph
// edges, so a line crossing another on the screen cannot create a shortcut.
const pisteCode = (r) => r.name.match(/^[DH]\d+/)?.[0] || r.name
const routeSpecs = [
  ['大顶子山', '青云大道', 'D14', 0],
  ['大顶子山', '逍遥大道', 'D14 D15 D12 D11 D10', 1],
  ['大顶子山', '挑战者之路', 'D14 挑战者之路 D14', 1],
  ['大顶子山', 'D9 高级线', 'D14 D9 D10', 1],
  ['大顶子山', 'D12 高级线', 'D14 D12 D14', 1],
  ['大顶子山', 'D16 · H 索方向', 'D14 D16', 1],
  ['大顶子山', 'D17 接 D16', 'D14 D16 D17 D16', 2],
  ['大顶子山', 'D21 · J 索方向', 'D14 D16 D21 D20（下段）', 2],
  ['大顶子山', 'D25 · M 索方向', 'D14 D25', 1],
  ['大顶子山', 'D27 · M 索方向', 'D14 D27', 1],
  ['大顶子山', '闪电道 · D28', 'D13 D28 D29（下段）', 1],
  ['大顶子山', '闪电道 · D30', 'D13 D28 D30（上段） D30（下段） D29（下段）', 2],
  ['大顶子山', '林海雪原 · D4', '林海雪原 D4（上段） D4（下段） 公园雪道', 1],
  ['南楼山', '追风大道 · 暮雪道', 'H10 H16 星光大道', 0],
  ['南楼山', '凌云大道 · 阳光大道', 'H10 凌云大道 阳光大道 星光大道', 1],
  ['南楼山', 'H13 · 南楼大道', 'H10 凌云大道 H13 H18南楼大道（下段） 阳光大道 星光大道', 2],
  ['南楼山', '岗梁道 · 星光大道', 'H6 星光大道', 0],
  ['南楼山', '岗梁道 · H7', 'H6 H7 H6 星光大道', 1],
  ['南楼山', 'H5 · 星光大道', 'H6 H5（上段） H5（下段） 星光大道', 1],
  ['山腰出发', '星光大道', '星光大道', 0],
  ['山腰出发', 'D3 · 星光大道', '星光大道 D3 星光大道', 1],
  ['山腰出发', '初级道', '初级道', 0],
]
function presetEdges(spec) {
  const names = spec.split(' ')
  function matches(run, i) {
    return run.name === names[i] || pisteCode(run) === names[i]
  }
  function follow(edge, i) {
    if (i === names.length - 1 && hyp(edge.to.p, edge.run.points.at(-1)) < 0.01) return [edge]
    const options = exitsAfter(edge)
    for (const next of options) {
      const k = next.run === edge.run ? i : i + 1
      if (!matches(next.run, k)) continue
      const rest = follow(next, k)
      if (rest) return [edge, ...rest]
    }
  }
  const first = downhill.edges.find((e) => !e.startS && matches(e.run, 0))
  const edges = first && follow(first, 0)
  if (!edges) throw Error('Unconnected replay ' + spec)
  return edges
}
const presets = routeSpecs.map(([group, name, spec, focus]) => ({
  group,
  name,
  focus,
  edges: presetEdges(spec),
}))

// Keep the replay on the chosen run wherever possible, then continue by
// the smallest downhill turn that can take the skier to a lower station area.
const completions = new Map()
function finishDescent(edge) {
  if (completions.has(edge)) return completions.get(edge)
  const turn = (e) => (e.run === edge.run ? -1 : Math.abs(angleFrom(edge.approach, edge.to.p, e.departure)))
  const next = exitsAfter(edge).sort((a, b) => turn(a) - turn(b))
  let tail
  for (const n of next) {
    tail = finishDescent(n)
    if (tail) break
  }
  const result = tail ? [edge, ...tail] : edge.to.z < 560 || edge.stops.length ? [edge] : null
  completions.set(edge, result)
  return result
}
function routeJunction(incoming, plannedEdge, step, i, d) {
  const pt = incoming.to.p
  const options = exitsAfter(incoming)
  const exits = options
    .filter((edge) => edge === plannedEdge || edge.to !== plannedEdge.to)
    .map((edge) => ({
      run: edge.run,
      edge,
      yaw: angleFrom(incoming.approach, pt, edge.departure),
      lifts: liftOptions(edge),
    }))
    .sort((a, b) => a.yaw - b.yaw)
  if (exits.length < 2) exits.length = 0
  exits.forEach((e, k) => (e.side = k === 0 ? '左侧' : k === exits.length - 1 ? '右侧' : '中间'))
  const children = exits.filter((e) => e.run !== incoming.run).sort((a, b) => a.edge.startS - b.edge.startS)
  const contacts = []
  for (const run of runs) {
    if (run === incoming.run || exits.some((e) => e.run === run)) continue
    const k = run.points.findIndex((q) => hyp(pt, q) < 0.1)
    if (k < 0) continue
    contacts.push({
      run,
      role: run === plannedEdge.run ? '接续' : k === run.points.length - 1 ? '汇入' : '交会',
    })
  }
  return {
    i,
    d,
    step,
    pt,
    arriving: incoming.run,
    children,
    contacts,
    exits,
    planned: exits.find((e) => e.edge === plannedEdge),
  }
}

let courseBounds,
  currentTrip,
  legs,
  activeLeg,
  route,
  chain,
  start,
  end,
  total,
  drop,
  mainRun,
  trailSamples,
  stops,
  junctions,
  forks,
  rideForks
const originalRun = presets[0].edges[0].run
const originalLength = presets[0].edges.reduce((d, e) => d + e.length, 0)
function setCourse(trip) {
  currentTrip = trip
  const { edges } = trip
  route = [edges[0].from.p]
  chain = [0]
  legs = []
  junctions = []
  for (const [step, edge] of edges.entries()) {
    const run = edge.run
    if (legs.at(-1)?.run !== run) legs.push({ run, d: chain.at(-1), i: route.length - 1 })
    const lo = run.points.findIndex((p) => hyp(p, edge.from.p) < 0.01)
    const hi = run.points.findIndex((p) => hyp(p, edge.to.p) < 0.01)
    if (lo < 0 || hi <= lo || hyp(route.at(-1), edge.from.p) > 0.01)
      throw Error('Broken piste connection ' + run.name)
    for (const p of run.points.slice(lo + 1, hi + 1)) {
      chain.push(chain.at(-1) + hyp(route.at(-1), p))
      route.push(p)
    }
    if (edges[step + 1])
      junctions.push(routeJunction(edge, edges[step + 1], step, route.length - 1, chain.at(-1)))
  }
  const xs = route.map((p) => p[0]),
    ys = route.map((p) => p[1])
  const margin = Math.max(180, (Math.max(...ys) - Math.min(...ys)) * 0.18)
  courseBounds = [
    Math.min(...xs) - margin,
    Math.max(...xs) + margin,
    Math.min(...ys) - 180,
    Math.max(...ys) + 180,
  ]
  start = route[0]
  end = route.at(-1)
  total = chain.at(-1)
  drop = elevation(start) - elevation(end)
  activeLeg = legs[0]
  mainRun = activeLeg.run
  trailSamples = samples(220, at)
  rideForks = forks = junctions.filter((j) => j.exits.length)
  const markers =
    trip === presets[0]
      ? defaultMarkers
      : [
          [0, '起点'],
          ...junctions
            .filter((j) => j.planned || j.contacts.some((e) => e.role === '接续'))
            .map((j) => [
              j.i,
              pisteCode(j.children[0]?.run || j.contacts.find((e) => e.role === '接续').run),
            ]),
          [route.length - 1, '终点'],
        ]
  stops = markers.map(([i, name]) => ({ i, d: chain[i], name, p: route[i] }))
}
setCourse(presets[0])
