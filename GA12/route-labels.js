// A label is attached to a sample in the named trail's own coordinate system.
// Both use the same projection at each frame, including on switchbacks.
const linework = runs.map((run) => {
  const pts = []
  let length = 0
  for (let k = 1; k < run.points.length; k++) {
    const a = run.points[k - 1],
      b = run.points[k],
      d = hyp(a, b),
      n = Math.ceil(d / 5)
    for (let i = 0; i < n; i++) {
      const p = lerp(a, b, i / n)
      pts.push({ p, z: heightAt(...p), s: length + (d * i) / n })
    }
    length += d
  }
  const last = run.points.at(-1)
  pts.push({ p: last, z: heightAt(...last), s: length })
  const xs = pts.map((a) => a.p[0]),
    ys = pts.map((a) => a.p[1])
  return { run, pts, bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
})
let denseLabels = false,
  showMesh = true,
  freeTilt = true,
  visibleLabels = [],
  lastLabelFrame
const levelNames = ['未标级', '初级', '中级', '高级', '高级']
// Grade alternatives share a fixed area, so switching at a fork leaves
// every point and label in the same place.
let gradeStyle = 'core',
  focusLevel = 3
// Screen-space cross sections. All pistes of a given grade share a style.
// Each pass gives width and intensity, zero cuts a channel for the next pass.
const lineGrades = {
  edge: [
    [[4, 1]],
    [
      [12, 0.36],
      [4, 1],
    ],
    [
      [12, 1],
      [8, 0],
      [8, 0.34],
      [4, 1],
    ],
  ],
  wave: [[[4, 1]], [[10, 1]], [[13, 1]]],
  rails: [
    [[4, 1]],
    [
      [8, 1],
      [3.4, 0],
    ],
    [
      [12, 1],
      [8, 0],
      [2.6, 1],
    ],
  ],
  core: [
    [[9, 1]],
    [
      [9, 1],
      [5, 0],
      [5, 0.44],
    ],
    [
      [9, 1],
      [5, 0],
    ],
  ],
  weight: [[[3, 1]], [[5.6, 1]], [[9, 1]]],
  tone: [[[5.6, 0.48]], [[5.6, 0.73]], [[5.6, 1]]],
}
function section(grade) {
  return lineGrades[gradeStyle]?.[Math.min(grade, 3) - 1]
}
// Modulate the edges only. Stationing from the start of the piste keeps
// the texture attached to the snow even when the visible segment changes.
function edgeWave(seg, grade) {
  const low = [],
    high = []
  const period = grade === 2 ? 26 : 16
  let travelled = 0
  for (let i = 1; i < seg.length; i++) {
    const a = seg[i - 1],
      b = seg[i],
      length = hyp(a, b)
    if (length < 0.01) continue
    const nx = (a[1] - b[1]) / length,
      ny = (b[0] - a[0]) / length
    const start = a.station ?? travelled,
      end = b.station ?? start + length
    const steps = Math.max(1, Math.ceil(((end - start) * 12) / period))
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        phase = (mix(start, end, t) / period) % 1
      const r = grade === 2 ? 4.7 - 2.7 * Math.cos(tau * phase) : 6.5 - 9 * Math.abs(phase - 0.5)
      const x = mix(a[0], b[0], t),
        y = mix(a[1], b[1], t)
      low.push([x + nx * r, y + ny * r])
      const inner = grade === 2 ? 2 : r
      high.push([x - nx * inner, y - ny * inner])
    }
    travelled = end
  }
  if (low.length) path(low.concat(high.reverse()), 1, [], true)
  path(seg, 3.8)
}
function pisteStroke(seg, grade) {
  // Never imply an unclassified piste is a single, beginner run.
  if (!grade && (lineGrades[gradeStyle] || insetStyle())) return alpha(0.35, () => path(seg, 1.8))
  if (gradeStyle === 'wave' && grade >= 2) return edgeWave(seg, Math.min(3, grade))
  const layers = section(grade)
  if (!layers) return path(seg, 4.5)
  for (const [w, intensity] of layers) {
    if (!intensity) knockout(() => path(seg, w))
    else alpha(intensity, () => path(seg, w))
  }
}
function gradeTicks(x, y, angle, n) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * 8
    ln(u, -8, u, 8, 3.6)
  }
  c.restore()
}
function insetStyle() {
  return gradeStyle === 'summit' || gradeStyle === 'stamp'
}
function trailInset(x, y, angle, n, side = -1) {
  if (gradeStyle === 'stamp') {
    c.beginPath()
    c.roundRect(x - 12, y - 12, 24, 24, 6)
    c.fill()
    knockout(() => tx(x, y + 5.8, levelNames[n][0], 17, 'center', 800))
    return
  }
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const points = [[-n * 6, 0]]
  for (let i = 0; i < n; i++) {
    const u = (2 * i - n) * 6
    points.push([u + 6, side * 11], [u + 12, 0])
  }
  knockout(() => path(points, 6))
  path(points, 3)
  ln(-n * 6 - 2, 0, n * 6 + 2, 0, 4.5)
  c.restore()
}
function gradeFooter() {
  if (gradeStyle === 'focus') {
    tx(115, 456, focusLevel === 2 ? '关注中级和高级' : '关注高级雪道', 20, 'center')
    return
  }
  for (let i = 1; i <= 3; i++) {
    const x = 26 + (i - 1) * 63
    if (lineGrades[gradeStyle] || gradeStyle === 'ticks' || insetStyle()) {
      pisteStroke(
        [
          [x, 449],
          [x + 24, 449],
        ],
        i,
      )
      if (insetStyle()) {
        c.save()
        c.translate(x + 12, 449)
        c.scale(0.76, 0.85)
        trailInset(0, 0, 0, i)
        c.restore()
      }
      if (gradeStyle === 'ticks') gradeTicks(x + 12, 449, 0, i)
    } else freeGrade(x + 12, 449, i)
    tx(x + 32, 456, levelNames[i][0], 18)
  }
}

function rideFooter(run) {
  gradeFooter()
  alpha(0.42, () => {
    ln(218, 436, 218, 462, 1.5)
    ln(422, 436, 422, 462, 1.5)
  })
  const name = fullName(run)
  c.font = '700 25px "DIN Alternate",Arial,"PingFang SC",sans-serif'
  const w = Math.min(154, c.measureText(name).width)
  icon(315 - w / 2, 448, 'pin', 0.78)
  c.textAlign = 'center'
  c.fillText(name, 334, 458, 154)
  icon(451, 448, 'mount', 0.66)
  tx(472, 456, '海拔', 19)
  tx(615, 458, metres(alt), 26, 'right', 700)
}

// Build a continuous falloff in display pixels, measured out from the
// edge of the piste. Composite the light before the grade fills and names.
const lightFalloff = (() => {
  const layers = []
  let accumulated = 0
  for (let r = 18; r >= 1; r--) {
    const target = 0.9 * Math.exp(-((r - 0.5) ** 2) / 46)
    layers.push([r, (target - accumulated) / (1 - accumulated)])
    accumulated = target
  }
  return layers
})()
function lightCurrentSnow(roads, run) {
  const road = roads.find((r) => r.run === run)
  if (!road) return
  // Independent subpaths prevent light bridging off-screen turns. One stroke
  // per radius keeps hairpins as bright as straight segments.
  const trace = new Path2D()
  for (const line of road.lines) {
    trace.moveTo(...line[0])
    for (let i = 1; i < line.length; i++) trace.lineTo(...line[i])
  }
  const w = section(run.grade)?.[0][0] ?? 4.5
  c.save()
  for (const [radius, opacity] of lightFalloff) {
    c.lineWidth = w + 2 * radius
    c.globalAlpha = opacity
    c.stroke(trace)
  }
  c.restore()
}
function freeGrade(x, y, grade) {
  if (!grade || ['shape', 'focus', 'near', 'sign'].includes(gradeStyle)) {
    levelMark(x, y, grade, 7.5)
    return
  }
  const n = Math.min(grade, 3)
  if (insetStyle()) {
    if (gradeStyle === 'stamp') trailInset(x, y, 0, n)
    else {
      c.save()
      c.translate(x, y + 5)
      c.scale(0.65, 0.9)
      trailInset(0, 0, 0, n)
      c.restore()
    }
  } else if (gradeStyle === 'ramp') {
    const h = [0, 6, 13, 22][n]
    path(
      [
        [x - 11, y + h / 2],
        [x + 11, y + h / 2],
        [x + 11, y - h / 2],
      ],
      1,
      [],
      true,
    )
  } else if (gradeStyle === 'dots') {
    if (n === 1) dot(x, y, 5)
    else {
      const v = n === 3 ? 5 : 0
      dot(x - 6, y + v, 4.6)
      dot(x + 6, y + v, 4.6)
      if (n === 3) dot(x, y - 6, 4.6)
    }
  } else if (gradeStyle === 'ticks') {
    ln(x - 11, y, x + 11, y, 3)
    gradeTicks(x, y, 0, n)
  } else if (gradeStyle === 'han') {
    c.lineWidth = 2
    c.strokeRect(x - 10, y - 10, 20, 20)
    tx(x, y + 5.5, levelNames[n][0], 16, 'center', 700)
  } else if (gradeStyle === 'bars') {
    for (let i = 0; i < n; i++) {
      const h = 10 + 5 * i
      c.fillRect(x + (i - (n - 1) / 2) * 8 - 2.5, y + 9 - h, 5, h)
    }
  } else {
    if (n === 3) dot(x, y, 10)
    else {
      arc(x, y, 8.5, 0, 360, 3)
      if (n === 2) arc(x, y, 8.5, -90, 90, 0, true)
    }
  }
}
function projectLines(project, radius) {
  const roads = []
  for (const {
    pts,
    run,
    bounds: [l, t, r, b],
  } of linework) {
    if (l > me[0] + radius || r < me[0] - radius || t > me[1] + radius || b < me[1] - radius) continue
    let lines = [],
      part = [],
      samples = [],
      near = Infinity
    const flush = () => {
      if (part.length > 1) lines.push(part)
      part = []
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        q = project(a.p, a.z)
      if (!q || q[0] < -32 || q[0] > 672 || q[1] < 30 || q[1] > 443) {
        flush()
        continue
      }
      if (gradeStyle === 'wave') q.station = a.s
      if (gradeStyle === 'core' && a.joinId !== undefined) q.joinId = a.joinId
      part.push(q)
      if (q[0] > 10 && q[0] < 630 && q[1] > 64 && q[1] < 411) {
        const d = hyp(a.p, me)
        samples.push({ q, d, i, s: a.s })
        near = Math.min(near, d)
      }
    }
    flush()
    if (lines.length && samples.length > 1) roads.push({ run, lines, samples, near })
  }
  return roads.sort((a, b) => a.near - b.near)
}
function glyphBox(p, angle, w, h) {
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    x = p[0],
    y = p[1]
  const hw = w / 2,
    hh = h / 2
  const corners = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ].map(([u, v]) => [x + u * cos - v * sin, y + u * sin + v * cos])
  function contains([a, b], pad = 0) {
    let dx = a - x,
      dy = b - y
    return Math.abs(dx * cos + dy * sin) < hw + pad && Math.abs(dy * cos - dx * sin) < hh + pad
  }
  function overlaps(b, pad = 6) {
    for (const [dx, dy] of [
      [cos, sin],
      [-sin, cos],
      [b.cos, b.sin],
      [-b.sin, b.cos],
    ]) {
      const s = dx * (b.x - x) + dy * (b.y - y)
      if (
        Math.abs(s) >
        hw * Math.abs(cos * dx + sin * dy) +
          hh * Math.abs(cos * dy - sin * dx) +
          b.hw * Math.abs(b.cos * dx + b.sin * dy) +
          b.hh * Math.abs(b.cos * dy - b.sin * dx) +
          pad
      )
        return false
    }
    return true
  }
  return { x, y, cos, sin, hw, hh, corners, contains, overlaps, angle }
}
function rotatedText(box, f) {
  c.save()
  c.translate(box.x, box.y)
  c.rotate(box.angle)
  f()
  c.restore()
}
// Only expand tracks that actually share the local junction. Parallel
// pistes remain compact even if their screen projections overlap.
function nearRuns() {
  const detail = new Set()
  for (const j of forks) {
    if (j.d - dist > 130 || j.d - dist < -25) continue
    for (const e of [...j.exits, ...j.contacts]) detail.add(e.run)
  }
  return detail
}
function placeTrailLabels(roads, blocks, course) {
  const compactNames = nameMode === 'halo'
  const nearby = gradeStyle === 'near' ? nearRuns() : new Set()
  const keep =
    lastLabelFrame &&
    Math.abs(lastLabelFrame.s - dist) < 12 &&
    Math.abs(lastLabelFrame.a - course) < 0.17 &&
    lastLabelFrame.zoom === zoom &&
    lastLabelFrame.tilt === freeTilt &&
    lastLabelFrame.details === denseLabels
      ? visibleLabels
      : []
  lastLabelFrame = { s: dist, a: course, zoom, tilt: freeTilt, details: denseLabels }
  visibleLabels = []
  const priority = (road) => {
    const old = keep.some((e) => e.run === road.run)
    const junction = junctions.find(
      (j) => j.d > dist - 15 && j.d < dist + 180 && j.children.some((e) => e.run === road.run),
    )
    return road.near - (old ? 30 : 0) - (junction ? 145 : 0) + Math.max(0, 12 - road.samples.length) * 9
  }
  // Keep the current piste in the collision geometry, but name it only in the footer.
  const sorted = roads.filter((r) => r.run !== mainRun).sort((a, b) => priority(a) - priority(b))
  for (const road of sorted) {
    if (visibleLabels.length >= (compactNames ? 8 : 6)) break
    const { run, samples: pts } = road
    if (pts.length < 4) continue
    const old = keep.find((o) => o.run === run)
    const next = forks.find(
      (j) => j.d > dist - 25 && j.d < dist + 200 && j.children.some((e) => e.run === run),
    )
    const sign = gradeStyle === 'sign' && !!run.grade
    const expanded = !sign && (gradeStyle === 'near' ? nearby.has(run) : denseLabels)
    if (nameMode !== 'beside') {
      const embedded = inlineName(road, roads, blocks, old, next, expanded)
      if (embedded) {
        visibleLabels.push(embedded)
        blocks.push(embedded.box)
        continue
      }
    }
    // Avoid floating text on tiny fragments at the frame edge. Only retain
    // the compact side fallback for an imminent junction or the skier's run.
    if (compactNames && !next && !nearby.has(run)) continue
    const options = [...new Set([fullName(run), shortName(run)])].flatMap((text, k) => {
      const font = compactNames ? 13 : text.length > 6 ? 20 : 22
      c.font = '650 ' + font + 'px "DIN Alternate",Arial,"PingFang SC",sans-serif'
      const w = Math.ceil(c.measureText(text).width)
      const simple = {
        text,
        font,
        w: w + (section(run.grade) ? 9 : 30),
        h: compactNames ? 19 : 28,
        penalty: k * 37,
      }
      if (compactNames && (expanded || sign))
        return [
          { ...simple, w: w + 42, details: expanded, sign },
          { ...simple, penalty: 100 + k * 37 },
        ]
      // Keep a compact fallback when a full caption would obscure a fork.
      if (sign)
        return [
          { ...simple, w: w + 78, h: 37, sign: true },
          { ...simple, penalty: 100 + k * 37 },
        ]
      if (expanded)
        return [
          { ...simple, w: Math.max(79, w + 33), h: 55, details: true },
          { ...simple, penalty: 110 + k * 37 },
        ]
      return [simple]
    })
    let best = null
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i],
        q = a.q
      if (q[0] < 16 || q[0] > 624 || q[1] < 70 || q[1] > 406 || hyp(q, [320, 310]) < 26) continue
      if (blocks.some((box) => box.contains(q, 4))) continue
      const before = pts[Math.max(0, i - 4)],
        after = pts[Math.min(pts.length - 1, i + 4)]
      if (after.i - before.i > 13) continue
      let dx = after.q[0] - before.q[0],
        dy = after.q[1] - before.q[1]
      let slope = Math.atan2(dy, dx)
      if (slope > Math.PI / 2) slope -= Math.PI
      if (slope < -Math.PI / 2) slope += Math.PI
      const vertical = Math.abs(slope) > 0.8
      // Avoid putting the anchor at a crossing shared by two pistes.
      const close = roads.some(
        (other) =>
          other !== road && other.samples.some(({ q: [x, y] }) => (q[0] - x) ** 2 + (q[1] - y) ** 2 < 144),
      )
      if (close) continue
      // On tight switchbacks, try setting the name beside the line if
      // neither its upper nor lower edge has enough room.
      for (const steep of vertical ? [true] : run.name.length >= 5 ? [false, true] : [false]) {
        if (steep && !vertical && best && best.score < 34) continue
        for (const rot of steep ? [0, 0.34, -0.34] : [cl(slope, -0.51, 0.51)]) {
          const u = steep ? Math.cos(rot) : -Math.sin(rot),
            v = steep ? Math.sin(rot) : Math.cos(rot)
          const base =
            (steep && !vertical ? 34 : 0) +
            (steep && rot ? 11 : 0) +
            0.044 * a.d +
            (next ? Math.max(0, a.s - 80) * 0.33 : 0) +
            (old ? Math.min(56, Math.abs(a.s - old.anchor.s) * 0.87) : 0)
          for (const { w, h, text, font, penalty, sign, details } of options)
            for (const side of [-1, 1])
              for (const offset of insetStyle() ? [17, 25, 8] : [8, 16, 25]) {
                const cost = base + penalty + (insetStyle() ? Math.abs(offset - 17) : offset - 8) * 0.85
                if (best && cost > best.score) break
                const sep = (steep ? w : h) / 2 + offset
                const center = [q[0] + u * sep * side, q[1] + v * sep * side]
                let score =
                  cost + 0.104 * hyp(center, [320, 223]) + (side > 0 && !steep ? 3 : 0) + Math.abs(rot) * 5
                if (old)
                  score +=
                    Math.min(44, hyp(center, [old.box.x, old.box.y]) * 0.45) + (old.text === text ? 0 : 9)
                if (best && score >= best.score) continue
                const box = glyphBox(center, rot, w, h)
                if (box.corners.some(([x, y]) => x < 12 || x > 628 || y < 67 || y > 408)) continue
                if (blocks.some((b) => box.overlaps(b))) continue
                if (
                  roads.some((other) =>
                    other.samples.some((b) =>
                      box.contains(b.q, lineGrades[gradeStyle] ? 7 : other === road ? 2 : 5),
                    ),
                  )
                )
                  continue
                if (
                  offset > 8 &&
                  roads.some(
                    (other) =>
                      other !== road &&
                      other.samples.some(
                        ({ q: [x, y] }) =>
                          (q[0] + u * side * offset * 0.5 - x) ** 2 +
                            (q[1] + v * side * offset * 0.5 - y) ** 2 <
                          (offset * 0.65) ** 2,
                      ),
                  )
                )
                  continue
                // Long captions may end beside a different trace. Prefer a shorter
                // caption where its free end could be mistaken for another line.
                if (steep && w > 105) {
                  const x = q[0] + u * side * (offset + w),
                    y = q[1] + v * side * (offset + w)
                  if (
                    roads.some(
                      (other) =>
                        other !== road &&
                        other.samples.some((b) => (b.q[0] - x) ** 2 + (b.q[1] - y) ** 2 < 30 ** 2),
                    )
                  )
                    score += 43
                }
                if (!best || score < best.score)
                  best = { run, anchor: a, box, score, text, font, slope, sign, details }
              }
        }
      }
    }
    if (best) {
      visibleLabels.push(best)
      blocks.push(best.box)
    }
  }
  // Clear the mesh before painting any ticks so adjacent names cannot erase them.
  for (const label of visibleLabels) {
    if (label.ribbon) {
      drawInlineName(label)
      continue
    }
    if (compactNames) continue
    const { box } = label
    rotatedText(box, () => knockout(() => c.fillRect(-box.hw, -box.hh, box.hw * 2, box.hh * 2)))
  }
  for (const { run, box, text, font, anchor, slope, sign, details, ribbon } of visibleLabels) {
    if (ribbon) continue
    if (compactNames) {
      const badge = !section(run.grade) && !details && !sign
      const caption = text + (details || sign ? ' ' + levelNames[run.grade] : '')
      const glyphs = [{ ch: caption, p: [badge ? 10 : 0, 0], angle: 0 }]
      if (badge) glyphs.unshift({ ch: null, p: [-box.hw + 10, 0], angle: 0 })
      rotatedText(box, () => drawHaloName({ glyphs, font, scale: 1, run }))
      continue
    }
    let markOnLine = !!section(run.grade)
    if ((gradeStyle === 'ticks' || insetStyle()) && run.grade) {
      // Keep each group intact near the clip edge or a tight bend.
      const pts = roads.find((r) => r.run === run).samples
      const candidates = pts
        .filter((a) => Math.abs(a.s - anchor.s) < 50 && hyp(a.q, anchor.q) < 28)
        .sort((a, b) => Math.abs(a.i - anchor.i) - Math.abs(b.i - anchor.i))
      for (const point of candidates) {
        const [x, y] = point.q,
          n = Math.min(3, run.grade)
        const peaks = gradeStyle === 'summit',
          stamp = gradeStyle === 'stamp'
        const half = peaks ? n * 6 + 2 : stamp ? 13 : 8
        let rot = slope,
          side = -1
        if (peaks) {
          const i = pts.indexOf(point)
          const a = pts[i - 1],
            b = pts[i + 1]
          if (!a || !b || b.i - a.i !== 2) continue
          rot = Math.atan2(b.q[1] - a.q[1], b.q[0] - a.q[0])
          if (rot > Math.PI / 2) rot -= Math.PI
          if (rot < -Math.PI / 2) rot += Math.PI
          if (Math.abs(rot) > 0.85 && Math.cos(rot) * (box.y - y) - Math.sin(rot) * (box.x - x) < 0) side = 1
          // Do not bridge bends with the straight baseline.
          const straight = (step) => {
            for (let k = i + step; k >= 0 && k < pts.length; k += step) {
              if (pts[k].i !== pts[k - step].i + step) break
              const dx = pts[k].q[0] - x,
                dy = pts[k].q[1] - y
              if (Math.abs(dx * Math.sin(rot) - dy * Math.cos(rot)) > 3) break
              if (Math.hypot(dx, dy) >= half) return true
            }
            return false
          }
          if (!straight(-1) || !straight(1)) continue
        }
        const offset = peaks ? side * 5 : 0
        const mark = glyphBox(
          [x - offset * Math.sin(rot), y + offset * Math.cos(rot)],
          stamp ? 0 : rot,
          half * 2,
          stamp ? 26 : 18,
        )
        if (mark.corners.some(([u, v]) => u < 4 || u > 636 || v < 66 || v > 409)) continue
        if (blocks.some((b) => mark.overlaps(b, 1))) continue
        if (roads.some((r) => r.run !== run && r.samples.some((a) => mark.contains(a.q, 8)))) continue
        if (insetStyle()) trailInset(x, y, rot, n, side)
        else gradeTicks(x, y, slope, n)
        blocks.push(mark)
        markOnLine = true
        break
      }
    }
    rotatedText(box, () => {
      if (sign) {
        c.lineWidth = 2.2
        c.beginPath()
        c.roundRect(-box.hw, -box.hh, box.hw * 2, box.hh * 2, 6)
        c.stroke()
        ln(box.hw - 57, -box.hh, box.hw - 57, box.hh, 2.2)
        tx(-box.hw + 8, font * 0.34, text, font, 'left', 650)
        tx(box.hw - 28, 7, levelNames[run.grade], 21, 'center', 600)
        return
      }
      const y = details ? -11 : 0
      if (gradeStyle === 'focus' && run.grade >= focusLevel) {
        c.lineWidth = 2.5
        c.beginPath()
        c.roundRect(-box.hw - 2, -box.hh - 1, box.hw * 2 + 4, box.hh * 2 + 2, 6)
        c.stroke()
      }
      if (!markOnLine) {
        c.save()
        c.translate(-box.hw + 12, y)
        if (gradeStyle !== 'han') c.rotate(-box.angle)
        freeGrade(0, 0, run.grade)
        c.restore()
      }
      tx(markOnLine ? 0 : -box.hw + 26, y + font * 0.34, text, font, markOnLine ? 'center' : 'left', 650)
      if (details) tx(0, 22, levelNames[run.grade], 20, 'center', 600)
    })
  }
}
// Heading comes from the local tangent of the simulation, independently
// of the smoothed camera. 0 degrees is north, increasing clockwise.
function trackHeading(d) {
  const from = along(d - 9),
    to = along(d + 9)
  const angle = Math.atan2(to[0] - from[0], to[1] - from[1])
  const degrees = (Math.round((angle * 180) / Math.PI) + 360) % 360
  const point = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][Math.round(degrees / 45) % 8]
  return { from, to, angle, degrees, label: point + ' ' + String(degrees).padStart(3, '0') + '°' }
}
function compass(heading) {
  c.save()
  c.translate(331, 34)
  arc(0, 0, 17, 0, 360, 2)
  ln(0, -20, 0, -14, 3)
  c.rotate(heading.angle)
  path(
    [
      [0, -13],
      [7, 9],
      [0, 5],
      [-7, 9],
    ],
    1,
    [],
    true,
  )
  c.restore()
  tx(361, 44, heading.label, 26)
}
// A moving terrain window. There is no active route or suggested exit.
// The active leg supplies the simulated skier’s observations and course.
function freeSki(example) {
  const course = direction(dist),
    sn = Math.sin(course),
    cs = Math.cos(course)
  const z0 = heightAt(...me),
    heading = trackHeading(dist)
  function camera(x, y, z) {
    const h = freeTilt ? (z - z0) * relief : 0
    const depth = freeTilt ? 360 / zoom + 0.42 * y - 0.908 * h : 430 / zoom
    if (depth <= 70) return null
    const f = 490 / depth
    return [320 + x * f, 310 - (freeTilt ? 0.908 * y + 0.42 * h : y) * f]
  }
  function project(p, z) {
    const dx = p[0] - me[0],
      dy = p[1] - me[1],
      x = dx * cs - dy * sn,
      y = dx * sn + dy * cs
    if (y < -170 / zoom || y > 605 / zoom) return null
    return camera(x, y, z)
  }
  function surface(x, y) {
    return camera(x, y, heightAt(me[0] + cs * x + sn * y, me[1] - sn * x + cs * y))
  }
  const roads = example?.roads ?? projectLines(project, 1100 / zoom)
  const fork = example ?? approachingFork(dist)
  const fullShade = showMesh && groundStyle === 'shade'
  if (fullShade) {
    drawGround(camera, surface, project, cs, sn, roads)
    // Keep orientation, altitude and the legend legible over the terrain.
    knockout(() =>
      alpha(0.77, () => {
        c.fillRect(0, 0, 640, 62)
        c.fillRect(0, 418, 640, 62)
      }),
    )
  }
  clipMap(() => {
    if (!fullShade) drawGround(camera, surface, project, cs, sn, roads)
    lightCurrentSnow(roads, mainRun)
    if (gradeStyle === 'core') drawCoreNetwork(roads)
    else for (const r of roads) for (const seg of r.lines) pisteStroke(seg, r.run.grade)
    const blocks = [glyphBox([320, 310], 0, 49, 49)]
    teamMarks = []
    const buddies = team && !example && projectBuddies(project, cs, sn, blocks)
    if (nameMode !== 'beside') liftMarks = placeLiftMarks(fork, roads, blocks)
    if (buddies) drawBuddies(buddies, blocks)
    placeTrailLabels(roads, blocks, course)
    if (nameMode === 'beside') liftMarks = placeLiftMarks(fork, roads, blocks)
    paintLiftMarks(liftMarks)
    // Project the bearing into the same tilted view as the pistes.
    const a = project(heading.from, heightAt(...heading.from))
    const b = project(heading.to, heightAt(...heading.to))
    knockout(() => dot(320, 310, 23))
    c.save()
    c.translate(320, 310)
    c.rotate(example ? 0 : Math.atan2(b[0] - a[0], a[1] - b[1]))
    arc(0, 0, 19, 0, 360, 3)
    path(
      [
        [0, -14],
        [10, 11],
        [0, 6],
        [-10, 11],
      ],
      1,
      [],
      true,
    )
    c.restore()
  }, fullShade)
  headerMap(example ? '四出口模拟' : team ? '北大湖  /  队友' : '北大湖  /  自由滑', speed + ' km/h')
  compass(heading)
  alpha(0.52, () => ln(26, 418, 614, 418))
  rideFooter(example?.current ?? mainRun)
}
