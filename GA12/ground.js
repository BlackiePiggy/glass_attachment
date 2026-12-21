// Every background shares the pistes' camera. Only the ground layer changes.
const groundChoices = [
  ['mesh', '网格', '原有纵横网格，显示坡面的透视变化'],
  ['contour', '等高线', '每 10 米一条，50 米主线加亮'],
  ['shade', '山影', '按坡向模拟明暗，叠加 50 米等高线'],
  ['slices', '横剖', '横向切片呈现前后起伏'],
  ['points', '点云', '用高程格网上的采样点描出坡面'],
  ['aspect', '坡向', '短纹从粗到细，细端朝向局部下坡'],
  ['bands', '分层', '每 20 米一层，同一画面内越亮越高'],
  ['corridor', '沿道', '只在各条雪道旁保留等高线，向外逐渐淡出'],
  ['landform', '脊谷', '局部凸起用实线，凹陷用虚线，近似显示脊谷'],
  ['none', '纯雪道', '隐藏地形底纹，保留贴地雪道'],
]
let groundStyle = 'shade'
const shadowModes = [
  ['classic', '原版', '原有山影，固定光向与对比度'],
  ['side', '侧光', '拉开向光坡和背光坡的明暗差'],
  ['relief', '浮雕', '突出山脊、沟谷和局部坡折'],
  ['steps', '分阶', '把坡面明暗压成五档，强调明暗边界'],
]
const lightDirections = [
  ['西北', 0.8, -0.6],
  ['东北', -0.8, -0.6],
  ['东南', -0.8, 0.6],
  ['西南', 0.8, 0.6],
]
let shadowMode = 'side',
  hillContrast = 1.45,
  lightIndex = 0

// Separate the local normal from the broader slope. Lighting stays fixed in
// map coordinates. No frame-dependent normalization as the camera turns.
function reliefLight(e, n, z) {
  if (shadowMode === 'classic') return hillLight(e, n)
  const [, lx, ly] = lightDirections[lightIndex]
  const x0 = heightAt(e - 20, n),
    x1 = heightAt(e + 20, n),
    y0 = heightAt(e, n - 20),
    y1 = heightAt(e, n + 20)
  const dx = (x1 - x0) / 40,
    dy = (y1 - y0) / 40
  const x2 = heightAt(e - 92, n),
    x3 = heightAt(e + 92, n),
    y2 = heightAt(e, n - 92),
    y3 = heightAt(e, n + 92)
  const wideX = (x3 - x2) / 184,
    wideY = (y3 - y2) / 184
  const sun = (dx * lx + dy * ly) / Math.sqrt(1 + dx * dx + dy * dy)
  const broad = wideX * lx + wideY * ly
  const convex = z - (x2 + x3 + y2 + y3) * 0.25
  if (shadowMode === 'relief') {
    const detail = z - (x0 + x1 + y0 + y1) * 0.25
    return 0.94 * (sun - 0.68 * broad) + 0.028 * convex + 0.07 * detail
  }
  return sun - 0.54 * broad + 0.006 * convex
}
// Stretch midtones but reserve the brightest green for pistes and labels.
function shadeTone(value) {
  // Smooth highlight rolloff preserves detail even on the brightest slope.
  const v = (value - 0.088) * hillContrast * 4.5
  const u = 0.5 + (0.5 * v) / Math.sqrt(1 + v * v)
  if (shadowMode !== 'steps') return 144 * u
  // Keep a short soft transition between the five levels.
  const step = 4 * u,
    lower = Math.floor(step)
  return 36 * (lower + cl((step - lower - 0.38) / 0.24, 0, 1))
}
const groundPane = document.createElement('canvas')
groundPane.width = 320
groundPane.height = 240
const groundInk = groundPane.getContext('2d')
const hillPixels = groundInk.createImageData(320, 240)
// Fade only the other surfaces. Hillshade extends behind the instruments.
const fade = Float32Array.from({ length: 320 * 240 }, (_, i) => {
  const x = i % 320,
    y = Math.floor(i / 320)
  const u = cl(Math.min((x - 5) / 35, (315 - x) / 35, (y - 32) / 24, (205 - y) / 24), 0, 1)
  return u * u * (3 - 2 * u)
})
for (let i = 0; i < hillPixels.data.length; i += 4) {
  hillPixels.data[i] = 115
  hillPixels.data[i + 1] = 255
  hillPixels.data[i + 2] = 133
}
// Interpolate illumination across projected triangles at half resolution.
// Only green opacity changes. This leaves the view between traces transparent.
function shadeFace(a, b, d, style, reference) {
  const ax = a.q[0] * 0.5,
    ay = a.q[1] * 0.5
  const bx = b.q[0] * 0.5,
    by = b.q[1] * 0.5
  const dx = d.q[0] * 0.5,
    dy = d.q[1] * 0.5
  const left = Math.max(0, Math.ceil(Math.min(ax, bx, dx)))
  const right = Math.min(319, Math.floor(Math.max(ax, bx, dx)))
  const top = Math.max(0, Math.ceil(Math.min(ay, by, dy)))
  const bottom = Math.min(239, Math.floor(Math.max(ay, by, dy)))
  if (left > right || top > bottom) return
  const det = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax)
  if (Math.abs(det) < 0.0001) return
  const ux = (dy - ay) / det,
    uy = (ax - dx) / det,
    vx = (ay - by) / det,
    vy = (bx - ax) / det
  for (let y = top; y <= bottom; y++) {
    let u = (left - ax) * ux + (y - ay) * uy,
      v = (left - ax) * vx + (y - ay) * vy
    for (let x = left; x <= right; x++, u += ux, v += vx) {
      if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
      let light = a.light + u * (b.light - a.light) + v * (d.light - a.light)
      if (style === 'shade' && shadowMode !== 'classic') light = shadeTone(light)
      else if (style === 'bands') {
        const height = 20 * Math.floor(light / 20) + 10
        light = cl(48 + 0.65 * (height - reference), 4, 97)
      } else if (style === 'landform') {
        light = cl(light * 5, 0, 78)
      }
      hillPixels.data[4 * (320 * y + x) + 3] = style === 'shade' ? light : light * fade[320 * y + x]
    }
  }
}
function hillLight(e, n) {
  const dx = (heightAt(e + 16, n) - heightAt(e - 16, n)) / 32
  const dy = (heightAt(e, n + 16) - heightAt(e, n - 16)) / 32
  // Light fixed to the terrain so turning does not relight the landscape.
  const amount = (0.28 + 0.8 * dx - 0.6 * dy) / Math.sqrt(1 + dx * dx + dy * dy)
  return 5 + 105 * cl(amount + 0.04, 0, 0.92)
}
function isoFace(a, b, d, step, major, minor, landform) {
  // Order by elevation. The long edge always intersects the contour.
  if (a.z > b.z) [a, b] = [b, a]
  if (b.z > d.z) [b, d] = [d, b]
  if (a.z > b.z) [a, b] = [b, a]
  for (let z = Math.floor(a.z / step) * step + step; z <= d.z; z += step) {
    const l = z <= b.z ? a : b,
      r = z <= b.z ? b : d
    const p = lerp(a.q, d.q, (z - a.z) / (d.z - a.z))
    const q = lerp(l.q, r.q, (z - l.z) / (r.z - l.z))
    if (landform && z === 0) continue
    const line = (landform ? z > 0 : z % 50 === 0) ? major : minor
    line.moveTo(...p)
    line.lineTo(...q)
  }
}
// Compare each terrain post to two surrounding rings. A planar slope
// cancels out, leaving broad convexities and depressions.
const ring = samples(8, (t) => [Math.cos(t * tau), Math.sin(t * tau)]).slice(0, 8)
function localRelief(e, n, z) {
  let total = 0
  for (const [x, y] of ring) total += heightAt(e + x * 70, n + y * 70) + heightAt(e + x * 130, n + y * 130)
  return z - total / 16
}
function drawRelief(camera, cs, sn, style) {
  const major = new Path2D(),
    minor = new Path2D()
  const landform = style === 'landform',
    bands = style === 'bands'
  const shaded = style === 'shade',
    filled = landform || bands || shaded
  const interval = shaded ? 50 : bands ? 20 : landform ? 5 : 10
  const reference = heightAt(...me)
  if (filled) for (let i = 3; i < hillPixels.data.length; i += 4) hillPixels.data[i] = 0
  let back = []
  // Extend the far field at a coarser spacing to cover the top of steep descents.
  for (let j = shaded ? 72 : 51; j >= (shaded ? -20 : -14); j--) {
    const row = []
    for (let i = -56; i <= 56; i++) {
      const far = Math.max(0, j - 51)
      const x = (i * (12 + far * 0.7)) / zoom,
        y = (j * 12 + far * 36) / zoom
      const e = me[0] + cs * x + sn * y,
        n = me[1] - sn * x + cs * y,
        z = heightAt(e, n)
      const q = camera(x, y, z)
      const value = landform ? localRelief(e, n, z) : z
      const v = q ? { q, z: value, light: shaded ? reliefLight(e, n, z) : value } : null
      const k = row.length,
        a = back[k - 1],
        b = back[k],
        d = row[k - 1]
      row.push(v)
      if (!a || !b || !d || !v) continue
      if (Math.max(a.q[1], b.q[1], d.q[1], v.q[1]) < 0 || Math.min(a.q[1], b.q[1], d.q[1], v.q[1]) > 480)
        continue
      if (filled) {
        shadeFace(a, b, v, style, reference)
        shadeFace(a, v, d, style, reference)
      }
      isoFace(a, b, v, interval, major, minor, landform)
      isoFace(a, v, d, interval, major, minor, landform)
    }
    back = row
  }
  if (filled) {
    groundInk.putImageData(hillPixels, 0, 0)
    alpha(mode === 0 || mode === 2 ? (shaded && shadowMode !== 'classic' ? 0.44 : 0.57) : 1, () =>
      c.drawImage(groundPane, 0, 0, 640, 480),
    )
  }
  if (landform) {
    c.save()
    c.lineWidth = 1.7
    alpha(0.48, () => c.stroke(major))
    c.setLineDash([2, 6])
    alpha(0.42, () => c.stroke(minor))
    c.restore()
    return
  }
  c.lineWidth = bands ? 1.8 : 1.3
  alpha(bands ? 0.32 : 0.26, () => c.stroke(minor))
  if (shaded && shadowMode === 'steps') return
  c.lineWidth = shaded ? 1.35 : bands ? 1.8 : 2
  alpha(shaded ? 0.28 : bands ? 0.32 : 0.52, () => c.stroke(major))
}
function groundPoints(project) {
  const spacing = 14 / zoom,
    r = 900 / zoom
  const points = [new Path2D(), new Path2D(), new Path2D()]
  for (let e = Math.floor((me[0] - r) / spacing) * spacing; e < me[0] + r; e += spacing) {
    for (let n = Math.floor((me[1] - r) / spacing) * spacing; n < me[1] + r; n += spacing) {
      const q = project([e, n], heightAt(e, n))
      if (!q || q[0] < 9 || q[0] > 631 || q[1] < 64 || q[1] > 411) continue
      const size = cl(0.62 + q[1] * 0.003, 0.75, 1.8)
      const group = points[Math.min(2, Math.floor(hillLight(e, n) / 29))]
      group.moveTo(q[0] + size, q[1])
      group.arc(...q, size, 0, tau)
    }
  }
  points.forEach((p, i) => alpha(0.25 + i * 0.17, () => c.fill(p)))
}
// Tapered hachures are tied to a fixed east/north lattice, independent of
// the skier and of the direction in which the trail was digitized.
function slopeHachures(project) {
  const spacing = 28 / zoom,
    range = 900 / zoom
  const paths = [new Path2D(), new Path2D(), new Path2D()]
  for (let i = Math.floor((me[0] - range) / spacing); i * spacing < me[0] + range; i++) {
    for (let j = Math.floor((me[1] - range) / spacing); j * spacing < me[1] + range; j++) {
      const e = (i + (j % 2 !== 0 ? 0.5 : 0)) * spacing,
        n = j * spacing
      const q = project([e, n], heightAt(e, n))
      if (!q || q[0] < -15 || q[0] > 655 || q[1] < 44 || q[1] > 432) continue
      const dx = heightAt(e - 18, n) - heightAt(e + 18, n),
        dy = heightAt(e, n - 18) - heightAt(e, n + 18)
      const length = Math.hypot(dx, dy)
      if (length < 1.2) continue
      const f = (spacing * 0.34) / length
      const tip = [e + dx * f, n + dy * f],
        tail = [e - dx * f, n - dy * f]
      const a = project(tail, heightAt(...tail)),
        b = project(tip, heightAt(...tip))
      if (!a || !b || hyp(a, b) < 3) continue
      const k = cl(0.75 + q[1] * 0.003, 0.85, 1.8) / hyp(a, b)
      const u = (b[1] - a[1]) * k,
        v = (a[0] - b[0]) * k
      const stroke = paths[length > 13 ? 2 : length > 7 ? 1 : 0]
      stroke.moveTo(a[0] + u, a[1] + v)
      stroke.lineTo(...b)
      stroke.lineTo(a[0] - u, a[1] - v)
      stroke.closePath()
    }
  }
  paths.forEach((p, i) => alpha(0.29 + i * 0.115, () => c.fill(p)))
}
// The mask operates in display pixels. It does not imply a surveyed trail
// width. Apply it before the trail strokes, people or labels are rendered.
const corridorMask = document.createElement('canvas')
corridorMask.width = 640
corridorMask.height = 480
const maskInk = corridorMask.getContext('2d')
function keepCorridors(roads) {
  const traces = new Path2D()
  for (const road of roads)
    for (const line of road.lines) {
      traces.moveTo(...line[0])
      for (const p of line) traces.lineTo(...p)
    }
  maskInk.clearRect(0, 0, 640, 480)
  maskInk.lineCap = maskInk.lineJoin = 'round'
  for (let i = 9; i > 0; i--) {
    maskInk.globalAlpha = 1 / i
    maskInk.lineWidth = 20 + 12 * i
    maskInk.stroke(traces)
  }
  c.save()
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(corridorMask, 0, 0)
  c.restore()
}
function drawGround(camera, surface, project, cs, sn, roads) {
  if (!showMesh) return
  if (groundStyle === 'aspect') return slopeHachures(project)
  if (['contour', 'shade', 'bands', 'landform', 'corridor'].includes(groundStyle)) {
    drawRelief(camera, cs, sn, groundStyle)
    if (groundStyle === 'corridor') keepCorridors(roads)
    return
  }
  if (groundStyle === 'points') return groundPoints(project)
  if (groundStyle === 'slices') {
    for (let j = 30; j >= -8; j--) {
      const y = (j * 20) / zoom
      const line = samples(96, (t) => surface(((t - 0.5) * 1350) / zoom, y)).filter(Boolean)
      if (line.length < 2) continue
      const face = line.concat([
        [line.at(-1)[0], 460],
        [line[0][0], 460],
      ])
      knockout(() => path(face, 1, [], true))
      c.save()
      c.beginPath()
      for (const [x, v] of line) c.lineTo(x, v)
      for (let i = line.length - 1; i >= 0; i--) c.lineTo(line[i][0], line[i][1] + 6)
      alpha(0.07, () => c.fill())
      alpha(j % 4 ? 0.28 : 0.47, () => path(line, j % 4 ? 1.45 : 2))
      c.restore()
    }
    return
  }
  for (let i = -5; i <= 21; i++) {
    const y = (i * 29) / zoom
    const line = samples(50, (t) => surface(((t - 0.5) * 1100) / zoom, y)).filter(Boolean)
    alpha(i % 4 ? 0.2 : 0.33, () => path(line, i % 4 ? 1.2 : 1.7))
  }
  alpha(0.14, () => {
    for (let i = -13; i <= 13; i++)
      path(samples(35, (t) => surface((i * 40) / zoom, (t * 747 - 145) / zoom)).filter(Boolean), 1.4)
  })
}
