// Use projected distance for typography. The anchor's index and world distance
// still belong to the original piste, so camera movement doesn't slide its name.
let nameMode = 'halo'
function ribbonSample(pts, index, delta) {
  const step = Math.sign(delta)
  let left = Math.abs(delta)
  if (!step) return pts[index].q
  for (let j = index + step; pts[j]; j += step) {
    const a = pts[j - step],
      b = pts[j]
    if (b.i - a.i !== step) return null
    const length = hyp(a.q, b.q)
    if (length >= left) return lerp(a.q, b.q, left / length)
    left -= length
  }
  return null
}
function inlineName(road, roads, blocks, old, next, expanded) {
  const { run, samples: pts } = road
  const grade = Math.min(3, run.grade)
  const joins = pts.filter((p) => p.q.joinId !== undefined)
  const details = grade && (expanded || gradeStyle === 'sign')
  const badge = !details && !section(grade)
  const compact = nameMode === 'halo'
  const sizes = compact ? [15, 13] : [18, 16]
  const markWidth = badge ? (compact ? 18 : 21) : 0
  const gradeText = details ? ' ' + levelNames[grade] : ''
  const names = [...new Set([fullName(run), shortName(run)])]
  let best
  for (const text of names) {
    for (const font of sizes) {
      const scale = compact
        ? font === 13
          ? 0.94
          : 1
        : font === 16
          ? gradeStyle === 'core' && text.length > 5
            ? 0.83
            : 0.9
          : 1
      c.font = '700 ' + font + 'px Arial,"PingFang SC",sans-serif'
      const letters = Array.from(text + gradeText, (ch) => ({
        ch,
        w: compact && ch === ' ' ? 2.5 : c.measureText(ch).width * scale + 0.35,
      }))
      const width = Math.max(
        14,
        letters.reduce((w, l) => w + l.w, markWidth),
      )
      const half = width / 2 + (compact ? 3 : 5),
        height = font + (compact ? 4 : 9)
      const penalty = font === sizes[0] ? 0 : 13
      for (let i = 1; i < pts.length - 1; i++) {
        const anchor = pts[i],
          center = anchor.q
        // A distant return leg of a hairpin can appear beside its own fork.
        // Prefer a short name at the fork to a full one on that return leg.
        if (next && road.run !== mainRun && next.children.some((e) => e.run === run) && anchor.s > 180)
          continue
        const score =
          penalty +
          anchor.d * 0.05 +
          hyp(center, [320, 227]) * 0.09 +
          (next ? Math.max(0, anchor.s - 80) * 0.42 : 0) +
          (old ? Math.min(59, Math.abs(old.anchor.s - anchor.s) * 1.25) : 0)
        if (best && score >= best.score) continue
        const at = (delta) => ribbonSample(pts, i, delta)
        const left = at(-half),
          right = at(half)
        if (!left || !right || hyp(left, right) < (compact ? 1.87 : 1.91) * half) continue
        const flip =
          Math.abs(right[0] - left[0]) < 0.1 * half && old?.flip ? old.flip : right[0] < left[0] ? -1 : 1
        const dx = (right[0] - left[0]) * flip,
          dy = (right[1] - left[1]) * flip
        const slope = Math.atan2(dy, dx)
        const box = glyphBox(center, slope, 2 * half + (compact ? 0 : 6), height + (compact ? 1 : 5))
        if (box.corners.some(([x, y]) => x < 6 || x > 634 || y < 64 || y > 415)) continue
        if (blocks.some((b) => box.overlaps(b, b.lift ? 1 : 6))) continue
        if (
          roads.some(
            (r) => r !== road && r.samples.some((p) => box.contains(p.q, p.q.joinId === undefined ? 5 : 8)),
          )
        )
          continue
        const ribbon = samples(Math.max(4, Math.ceil(width / 4)), (t) => at((t - 0.5) * (width - 10) * flip))
        if (ribbon.some(([x, y]) => Math.abs((x - center[0]) * box.sin - (y - center[1]) * box.cos) > 5))
          continue
        // Prefer a visible length of trail between a junction and either end of its name.
        const clearance = joins.reduce(
          (d, { q }) => Math.min(d, hyp(q, ribbon[0]), hyp(q, ribbon.at(-1))),
          Infinity,
        )
        const cost =
          score +
          Math.max(0, 30 - clearance) * 1.2 +
          Math.abs(slope) * 5 +
          (old?.font && old.font !== font ? 4 : 0)
        if (best && cost >= best.score) continue
        const glyphs = []
        let x = -width / 2
        for (const { ch, w } of badge ? [{ ch: null, w: markWidth }, ...letters] : letters) {
          const s = x + w / 2,
            r = Math.min(8, w / 2 + 3)
          const a = at((s - r) * flip),
            b = at((s + r) * flip)
          const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
          const diff = Math.atan2(Math.sin(angle - slope), Math.cos(angle - slope))
          if (Math.abs(diff) > (compact ? 0.54 : 0.46)) break
          glyphs.push({ ch, p: at(s * flip), angle: slope + diff * 0.86 })
          x += w
        }
        if (glyphs.length !== letters.length + Number(badge)) continue
        best = {
          run,
          anchor,
          text,
          font,
          scale,
          slope,
          flip,
          box,
          glyphs,
          ribbon,
          height,
          score: cost,
          details: !!details,
          sign: gradeStyle === 'sign',
        }
      }
    }
    if (best) return best
  }
}
// Remove light around the shape of each letter, without widening the piste.
// Cut the whole halo before painting any green so neighbours cannot erase it.
function drawHaloName({ glyphs, font, scale, run }) {
  for (const halo of [true, false]) {
    c.save()
    if (halo) c.globalCompositeOperation = 'destination-out'
    c.lineWidth = 5.2
    c.lineJoin = 'round'
    c.font = '700 ' + font + 'px Arial,"PingFang SC",sans-serif'
    c.textAlign = 'center'
    for (const { ch, p, angle } of glyphs) {
      c.save()
      c.translate(...p)
      c.rotate(angle)
      if (ch === null) {
        if (halo) dot(0, 0, 9.3)
        else {
          c.scale(0.59, 0.59)
          freeGrade(0, 0, run.grade)
        }
      } else {
        c.scale(scale, 1)
        if (halo) c.strokeText(ch, 0, font * 0.355)
        else c.fillText(ch, 0, font * 0.355)
      }
      c.restore()
    }
    c.restore()
  }
}
function drawInlineName(label) {
  if (nameMode === 'halo') return drawHaloName(label)
  const { ribbon, height, glyphs, font, scale, run } = label
  const solid = nameMode === 'solid'
  const border = gradeStyle === 'focus' && run.grade >= focusLevel ? 3.5 : 1.8
  path(ribbon, height)
  if (!solid) knockout(() => path(ribbon, height - 2 * border))
  for (const { ch, p, angle } of glyphs) {
    c.save()
    c.translate(...p)
    c.rotate(angle)
    const paint = () => {
      if (ch === null) {
        c.scale(0.69, 0.69)
        if (gradeStyle === 'stamp' && run.grade) {
          tx(0, 7, levelNames[run.grade][0], 22, 'center', 800)
          ln(15, -10, 15, 10, 1.6)
        } else freeGrade(0, 0, run.grade)
      } else {
        c.scale(scale, 1)
        c.font = '700 ' + font + 'px Arial,"PingFang SC",sans-serif'
        c.textAlign = 'center'
        c.fillText(ch, 0, font * 0.355)
      }
    }
    if (solid) knockout(paint)
    else paint()
    c.restore()
  }
}
