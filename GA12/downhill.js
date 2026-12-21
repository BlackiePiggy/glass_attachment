// Build the live preview from shared source vertices, never screen crossings.
// Use the source downhill direction AND elevation. A lower path cannot traverse
// a merge backwards, even when the incoming line is closer to a lift.
const forkRange = 120
function buildDownhillGraph() {
  const nodes = new Map(),
    edges = []
  for (const run of runs) {
    for (const p of run.points) {
      const key = p.join(',')
      if (!nodes.has(key)) nodes.set(key, { p, z: heightAt(...p), out: [] })
    }
  }
  const stations = lifts.flatMap((lift, i) => {
    if (liftData.features[i].properties.kind === 'magic_carpet') return []
    const a = lift.points[0],
      b = lift.points.at(-1)
    const p = heightAt(...a) < heightAt(...b) ? a : b
    return [{ name: lift.name.replace(/索$/, ''), p, z: heightAt(...p) }]
  })
  for (const { run, pts } of linework) {
    if (pts[0].z <= pts.at(-1).z) continue
    let start = 0
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].joinId === undefined && i !== pts.length - 1) continue
      const part = pts.slice(start, i + 1)
      start = i
      const from = nodes.get(part[0].p.join(',')),
        to = nodes.get(part.at(-1).p.join(','))
      if (!from || !to || from.z - to.z < 0.5) continue
      // The 30 m raster has small undulations. Reject sustained rises, and
      // check the departure separately so the net drop cannot hide an uphill turn.
      let low = from.z,
        rise = 0
      for (const sample of part) {
        low = Math.min(low, sample.z)
        rise = Math.max(rise, sample.z - low)
      }
      const departure = part.find((p) => p.s - part[0].s >= 30) || part.at(-1)
      if (rise > 2.5 || departure.z >= from.z) continue
      const length = part.at(-1).s - part[0].s
      const edge = {
        run,
        from,
        to,
        startS: part[0].s,
        length,
        departure: departure.p,
        approach: (part.findLast((p) => part.at(-1).s - p.s >= 30) || part[0]).p,
        stops: [],
      }
      // Only a lower station beside the actual track counts. Never snap
      // to a cable span, upper tower or station higher than the approach.
      for (const station of stations) {
        let best
        for (const a of part) {
          if (a.z < station.z) continue
          const gap = hyp(a.p, station.p)
          if (gap > 75 || gap >= (best?.gap ?? Infinity)) continue
          best = { station, gap, d: a.s - part[0].s, at: a.p }
        }
        if (best) edge.stops.push(best)
      }
      from.out.push(edge)
      edges.push(edge)
    }
  }
  return { nodes, edges, stations }
}
const downhill = buildDownhillGraph()
function exitsAfter(edge) {
  return edge.to.out.filter(
    (next) =>
      next.run === edge.run || Math.abs(angleFrom(edge.approach, edge.to.p, next.departure)) < Math.PI * 0.5,
  )
}
function liftOptions(first) {
  // Directed acyclic graph (every edge ends lower). Prefer fewer changes
  // of piste, then the closest approach to each boarding area.
  const results = new Map(),
    seen = new Map()
  function visit(edge, via, travel) {
    const path = via.at(-1) === edge.run ? via : via.concat(edge.run)
    const previous = seen.get(edge)
    if (previous && (previous.n < path.length || (previous.n === path.length && previous.d <= travel))) return
    seen.set(edge, { n: path.length, d: travel })
    for (const stop of edge.stops) {
      const name = stop.station.name,
        old = results.get(name)
      if (!old || path.length < old.path.length || (path.length === old.path.length && stop.gap < old.gap))
        results.set(name, { ...stop, name, path, travel: travel + stop.d })
    }
    for (const next of exitsAfter(edge)) visit(next, path, travel + edge.length)
  }
  visit(first, [], 0)
  return [...results.values()].sort(
    (a, b) => a.path.length - b.path.length || a.gap - b.gap || a.travel - b.travel,
  )
}
function approachingFork(s) {
  return rideForks.find((j) => j.d >= s - 0.05 && j.d - s <= forkRange + 0.05)
}

// Show one candidate per exit. Prefer a station on the same piste, then
// the shortest sampled descent plus the remaining gap to the lower station.
function liftCaption(exit) {
  const direct = exit.lifts.filter((l) => l.path?.length === 1)
  const choices = direct.length ? direct : exit.lifts
  const stop = choices.reduce(
    (best, l) => (!best || l.travel + l.gap < best.travel + best.gap ? l : best),
    null,
  )
  return stop ? stop.name + '索' : ''
}

// Both the arrow and its tangent use samples of the projected outgoing
// edge. Do not anchor on the inbound arm, or beyond the next shared node.
let liftMarks = []
function placeLiftMarks(fork, roads, blocks) {
  const marks = []
  if (!fork) return marks
  c.save()
  for (const [index, exit] of fork.exits.entries()) {
    const text = liftCaption(exit)
    const road = roads.find((r) => r.run === exit.run)
    if (!text || !road) continue
    const from = exit.edge?.startS ?? 0
    const to = from + Math.min(150, exit.edge?.length ?? Infinity)
    const points = road.samples.filter((a) => a.s >= from && a.s <= to)
    // A switchback may leave the viewport and return elsewhere.
    // Only the continuous stretch visible from the fork is eligible.
    if (!points.length || points[0].s > from + 0.1) continue
    const breakAt = points.findIndex((p, i) => p.i !== points[0].i + i)
    if (breakAt >= 0) points.length = breakAt
    const preferred = Math.sign(index - (fork.exits.length - 1) / 2)
    // Let two almost-parallel arms separate before tagging the outer arm.
    const parallel =
      exit.run !== mainRun && fork.exits.some((e) => e !== exit && Math.abs(e.yaw - exit.yaw) < 0.27)
    const target = parallel ? 93 : 55
    const previous = liftMarks.find(
      (m) => m.exit === exit && Math.abs(m.dist - dist) < 18 && m.zoom === zoom && m.tilt === freeTilt,
    )
    const blocked = (b) =>
      b.corners.some(([x, y]) => x < 13 || x > 627 || y < 69 || y > 406) ||
      blocks.some((other) => b.overlaps(other, 3))
    let best
    for (const compact of [false, true]) {
      const size = compact ? 14 : 17
      c.font = '700 ' + size + 'px Arial,"PingFang SC",sans-serif'
      const w = Math.ceil(c.measureText(text).width) + 2
      for (let i = 1; i < points.length - 1; i++) {
        const anchor = points[i],
          [x, y] = anchor.q
        const s = anchor.s - from
        if (s < (compact ? 8 : 15)) continue
        const before = points[Math.max(0, i - 2)],
          after = points[Math.min(points.length - 1, i + 2)]
        if (after.i - before.i > 4 || hyp(before.q, after.q) < 3) continue
        const angle = Math.atan2(after.q[1] - before.q[1], after.q[0] - before.q[0])
        const u = -Math.sin(angle),
          v = Math.cos(angle)
        const spread = (Math.abs(u) * w) / 2 + (Math.abs(v) * size) / 2
        for (const side of [-1, 1]) {
          const dx = side * u,
            dy = side * v
          const penalty = previous
            ? (previous.side === side ? 0 : 32) + Math.abs(anchor.s - previous.anchor.s) * 0.6
            : 0
          const base = Math.abs(s - target) + (preferred && preferred !== side ? 18 : 0) + penalty
          if (best && base >= best.score) continue
          const offset = compact ? 13 : 20
          const arrow = glyphBox(
            [x + dx * offset, y + dy * offset],
            angle,
            compact ? 19 : 26,
            compact ? 10 : 13,
          )
          if (
            blocked(arrow) ||
            roads.some((r) => r.samples.some((p) => arrow.contains(p.q, compact ? 4 : 6)))
          )
            continue
          const gap = (compact ? 7 : 10) + spread
          // Slide the caption along the tangent before shrinking either glyph.
          const positions = [
            [gap, 0],
            [gap, -12],
            [gap, 12],
            [gap, -22],
            [gap, 22],
          ]
          if (compact) {
            const along = 13 + (Math.abs(v) * w) / 2 + (Math.abs(u) * size) / 2
            positions.push(
              [3, along],
              [3, -along],
              [gap + 8, 0],
              [gap + 8, -12],
              [gap + 8, 12],
              [gap + 14, -18],
              [gap + 14, 18],
            )
          }
          for (const [away, shift] of positions) {
            let score = base + Math.abs(shift) * 0.8
            if (best && score >= best.score) continue
            const label = glyphBox(
              [arrow.x + dx * away + v * shift, arrow.y + dy * away - u * shift],
              0,
              w,
              size + 2,
            )
            if (blocked(label)) continue
            let near = false,
              over = false
            for (const r of roads) {
              for (const { q } of r.samples) {
                if (label.contains(q, compact ? 4 : 7)) {
                  over = true
                  break
                }
                if (r !== road && label.contains(q, 16)) near = true
              }
              if (over) break
            }
            if (over) continue
            if (near) score += 23
            if (!best || score < best.score)
              best = { exit, text, anchor, arrow, label, side, size, score, dist, zoom, tilt: freeTilt }
          }
        }
      }
      if (best) break
    }
    if (!best) continue
    best.arrow.lift = best.label.lift = true
    blocks.push(best.arrow, best.label)
    marks.push(best)
  }
  c.restore()
  return marks
}
function paintLiftMarks(marks) {
  for (const { arrow, label, text, size } of marks) {
    c.save()
    c.textAlign = 'center'
    c.font = '700 ' + size + 'px Arial,"PingFang SC",sans-serif'
    const shaft = [
      [-11, 0],
      [10, 0],
    ]
    const head = [
      [3, -5],
      [10, 0],
      [3, 5],
    ]
    const draw = (width) =>
      rotatedText(arrow, () => {
        c.scale(arrow.hw / 13, arrow.hw / 13)
        path(shaft, width)
        path(head, width)
      })
    knockout(() => {
      c.lineWidth = 4
      c.strokeText(text, label.x, label.y + size * 0.35)
      draw(6.5)
    })
    c.fillText(text, label.x, label.y + size * 0.35)
    draw(3)
    c.restore()
  }
}
let lastLiftPanel
function updateLiftPanel() {
  const active =
    !off && gps && !press && ((page === 5 && (view === 0 || mode === 3)) || (rideView() && online))
  const j = active && approachingFork(dist)
  const details = $('liftDetails')
  details.hidden = !j
  if (!j) {
    lastLiftPanel = null
    return
  }
  $('liftRange').textContent = metresAhead(j)
  if (lastLiftPanel === j) return
  lastLiftPanel = j
  const list = $('liftPaths')
  list.replaceChildren()
  for (const exit of j.exits) {
    const heading = document.createElement('strong')
    heading.textContent = fullName(exit.run) + ' · ' + levels[exit.run.grade]
    list.append(heading)
    for (const stop of exit.lifts) {
      const row = document.createElement('div')
      const lift = document.createElement('b')
      lift.textContent = stop.name + '索'
      const route = document.createElement('span')
      route.textContent = stop.path.map(fullName).join(' → ')
      const distance = document.createElement('small')
      distance.textContent = '距下站约 ' + Math.round(stop.gap) + ' m'
      row.append(lift, route, distance)
      list.append(row)
    }
    if (!exit.lifts.length) list.append('未找到可信的下站连接')
  }
}
