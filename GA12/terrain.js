const variants = [
  [
    '自由滑',
    '可按难度切换雪道样式。圆环内的箭头表示当前滑行方向，顶部显示相对正北的方位角，右下角显示海拔。名称和难度随雪道移动。',
  ],
  ['等高线沙盘', '北大湖全景，等高距 50 米。粗线为本趟路线，虚线为主要索道。'],
  ['山脊切片', '分层绘制沿途山坡，亮线为本趟路线。'],
  ['立体雪道网', '从侧上方看本趟路线和邻近雪道的连接关系。虚线为索道。'],
  ['队友高差', '菱形是队友模拟位置，正负数显示相对海拔。'],
  ['单道剖面', '横轴是累计平面距离，纵轴为地表高程。虚线为已滑部分。'],
]
let me,
  angle = 0,
  relief = 1,
  team = true,
  zoom = 1
function knockout(f) {
  c.save()
  c.globalCompositeOperation = 'destination-out'
  f()
  c.restore()
}
function clipMap(f, fullWidth = false) {
  c.save()
  c.beginPath()
  if (fullWidth) c.rect(0, 62, 640, 356)
  else c.rect(10, 65, 620, 345)
  c.clip()
  f()
  c.restore()
}
function pin(p, self = false, dir = 0) {
  c.save()
  c.translate(...p)
  c.rotate(dir)
  knockout(() => dot(0, 0, self ? 24 : 14))
  if (self) {
    path(
      [
        [0, -20],
        [15, 15],
        [0, 9],
        [-15, 15],
        [0, -20],
      ],
      1,
      [],
      true,
    )
    alpha(0.8, () => arc(0, 0, 23, 25, 155, 3))
  } else {
    diamond(0, 0, 10)
    dot(0, 0, 2.5)
  }
  c.restore()
}
function tag([x, y], s, h = 22) {
  c.font = '650 ' + h + 'px Arial,"PingFang SC",sans-serif'
  let w = c.measureText(s).width + 16
  x = cl(x, 16 + w / 2, 624 - w / 2)
  y = cl(y, 69 + h / 2, 403 - h / 2)
  c.clearRect(x - w / 2, y - h * 0.63, w, h * 1.26)
  tx(x, y + h * 0.35, s, h, 'center', 650)
}
function headerMap(title, sub) {
  icon(42, 34, 'mount')
  tx(76, 45, title, 29)
  tx(612, 45, sub, 27, 'right')
  alpha(0.54, () => ln(26, 61, 614, 61))
}
function lowerMap() {
  alpha(0.58, () => ln(26, 417, 614, 417))
  tx(28, 460, metres(alt), 31)
  tx(317, 458, '剩余 ' + ((total - dist) / 1000).toFixed(2) + ' km', 26, 'center')
  tx(612, 458, '落差 ' + Math.max(0, alt - elevation(end)) + ' m', 25, 'right')
}
function contourLines(P, area) {
  c.beginPath()
  for (let [p, q] of contours) {
    if (p[0] < area[0] || p[0] > area[1] || p[1] < area[2] || p[1] > area[3]) continue
    c.moveTo(...P(p))
    c.lineTo(...P(q))
  }
  c.lineWidth = 1.5
  c.stroke()
}
function overview(flat = false) {
  const wide = !flat && view === 1,
    area = wide ? [-1810, 4810, -520, 2910] : courseBounds
  const rotation = flat ? 0 : rad((wide ? 179 : 147) + angle),
    cs = Math.cos(rotation),
    sn = Math.sin(rotation)
  function coord([x, y, h = heightAt(x, y)]) {
    return [
      x * cs - y * sn,
      -(x * sn + y * cs) * (flat ? 1 : wide ? 0.32 : 0.44) -
        (flat ? 0 : (h - 530) * relief * (wide ? 1.35 : 0.97)),
    ]
  }
  const grid = []
  for (let y = area[2]; y <= area[3]; y += 50)
    for (let x = area[0]; x <= area[1]; x += 50) grid.push(coord([x, y]))
  const xs = grid.map((p) => p[0]),
    ys = grid.map((p) => p[1])
  const left = Math.min(...xs),
    top = Math.min(...ys),
    w = Math.max(...xs) - left,
    h = Math.max(...ys) - top
  const P = (p) => {
    let [x, y] = coord(p)
    return [(flat ? 40 : 44) + ((x - left) / w) * (flat ? 345 : 546), 84 + ((y - top) / h) * 306]
  }
  headerMap(
    flat ? pisteCode(mainRun) + ' / 雪道图' : wide ? '北大湖  /  全景' : variants[view][0],
    flat ? (online ? '北向上' : '离线地图') : fullName(mainRun),
  )
  clipMap(() => {
    c.save()
    c.beginPath()
    c.rect(15, 65, flat ? 385 : 610, 345)
    c.clip()
    if (flat || wide) alpha(0.37, () => contourLines(P, area))
    if (!flat && view === 2) {
      for (let j = 0; j < 28; j++) {
        let y = mix(area[2], area[3], j / 27),
          r = samples(60, (t) => P([mix(area[0], area[1], t), y]))
        let poly = r.concat([P([area[1], y, 470]), P([area[0], y, 470])])
        knockout(() => path(poly, 1, [], true))
        alpha(0.06, () => path(poly, 1, [], true))
        alpha(j % 4 ? 0.4 : 0.66, () => path(r, 1.8))
      }
    }
    if (!flat && [3, 4].includes(view)) {
      alpha(0.28, () => {
        for (let i = 0; i < 12; i++) {
          const x = mix(area[0], area[1], i / 11),
            y = mix(area[2], area[3], i / 11)
          path([P([x, area[2], 500]), P([x, area[3], 500])], 1.5)
          path([P([area[0], y, 500]), P([area[1], y, 500])], 1.5)
        }
      })
      alpha(0.5, () =>
        route.forEach(([x, y], i) => {
          if (i % 4 === 0) path([P([x, y]), P([x, y, 500])], 1.6, [3, 5])
        }),
      )
    }
    if (flat || view !== 4) {
      for (const r of runs) {
        if (wide && r.points.length < 10) continue
        let line = r.points.map(P)
        knockout(() => path(line, 6))
        alpha(wide ? 0.62 : 0.75, () => path(line, wide ? 2.3 : 3))
      }
      if (flat || view !== 2)
        for (let r of lifts.filter((l) =>
          (wide
            ? ['D', '大G', 'B', 'C', 'E', 'H']
            : ['大G', 'G', 'H', 'K', 'J', 'O', 'M', 'D', 'A索', 'B', 'C', 'E', 'UU']
          ).includes(l.name),
        )) {
          let a = P(r.points[0]),
            b = P(r.points.at(-1))
          alpha(0.65, () => path([a, b], 2.5, [6, 6]))
          arc(...a, 4)
          arc(...b, 4)
        }
    } else alpha(0.28, () => contourLines(P, area))
    const line = trailSamples.map(P)
    knockout(() => path(line, 15))
    path(line, wide ? 7 : 9)
    if (!flat && view === 3) knockout(() => path(line, 3.5))
    if (wide) {
      tag([P(runs[0].points[0])[0] + 20, P(runs[0].points[0])[1] - 21], '南楼山')
      tag([P(originalRun.points[0])[0] - 66, P(originalRun.points[0])[1] - 18], '大顶子山')
      tag([cl(P(end)[0] + 64, 45, 570), cl(P(end)[1] + 16, 90, 392)], '终点')
    } else if (flat || view === 3) {
      const labels = []
      for (const stop of stops.slice(1, -1)) {
        const [x, y] = P(stop.p)
        const name = stop.name.split(' ')[0]
        const w = Math.min(155, 22 + name.length * 19)
        for (const side of [x < 195 ? 1 : -1, x < 195 ? -1 : 1]) {
          const q = [x + side * (w / 2 + 12), y - 8]
          const box = glyphBox(q, 0, w, 27)
          if (
            box.corners.some(([a, b]) => a < 20 || a > (flat ? 390 : 615) || b < 70 || b > 403) ||
            labels.some((l) => box.overlaps(l)) ||
            box.contains(P(me), 30)
          )
            continue
          dot(x, y, 4)
          tag(q, name, 17)
          labels.push(box)
          break
        }
        if (labels.length >= 4) break
      }
    }
    if (team && !wide)
      for (let [p, n] of members()) {
        let [x, y] = P(p)
        if (!flat && view === 4) {
          let m = [x + (p === lin ? 85 : -85), y + (p === lin ? -50 : 48)]
          path([[x, y], m], 2, [5, 4])
          tag(m, n + ' ' + (elevation(p) > alt ? '+' : '') + (elevation(p) - alt) + ' m', 24)
        }
        pin([x, y])
      }
    for (const s of pins) icon(...P(s.loc), 'flag', 0.9)
    let a = P(along(dist - 10)),
      b = P(along(dist + 10))
    pin(P(me), true, Math.atan2(b[0] - a[0], a[1] - b[1]))
    c.restore()
    if (flat) {
      alpha(0.52, () => ln(418, 90, 418, 390))
      tx(448, 128, pisteCode(mainRun), 27)
      tx(448, 182, speed + ' km/h', 32)
      if (team)
        members().forEach(([p, n], i) => {
          tx(448, 230 + i * 68, n, 22)
          tx(448, 259 + i * 68, metres(distanceTo(p)), 25)
        })
      else tx(448, 268, online ? '队友隐藏' : '队伍离线', 26)
    }
  })
  lowerMap()
}
function profile() {
  headerMap(pisteCode(mainRun) + ' / 纵剖面', Math.round(progress * 100) + ' %')
  const P = (d) => [50 + (540 * d) / total, 368 - ((heightAt(...along(d)) - elevation(end)) * 245) / drop]
  alpha(0.36, () => {
    for (let i = 0; i < 5; i++) ln(50, 123 + 61 * i, 590, 123 + 61 * i, 1.6, [5, 7])
  })
  let whole = samples(180, (t) => P(total * t))
  alpha(0.13, () => path([...whole, [590, 372], [50, 372]], 1, [], true))
  path(
    samples(90, (t) => P(t * dist)),
    4,
    [7, 8],
  )
  path(
    samples(110, (t) => P(dist + (total - dist) * t)),
    7,
  )
  for (let { i } of stops.slice(1, -1)) {
    let [x, y] = P(chain[i])
    ln(x, y, x, 372, 1.5)
    dot(x, y, 4)
  }
  tx(49, 101, metres(elevation(start)), 22)
  tx(590, 332, metres(elevation(end)), 22, 'right')
  const q = P(dist)
  ln(q[0], q[1], q[0], 375, 3)
  pin(q, true, 1.82)
  tx(50, 401, '0', 20)
  tx(590, 401, (total / 1000).toFixed(2) + ' km', 20, 'right')
  lowerMap()
}
// Oblique, heading-up pinhole camera. The strip's width is symbolic.
function follow() {
  const heading = direction(dist) + rad(angle),
    cs = Math.cos(heading),
    sn = Math.sin(heading)
  const z0 = heightAt(...me),
    range = 530 / zoom
  function cameraPoint(x, y, h) {
    let k = 490 / (215 / zoom + 0.57 * y - 0.82 * h)
    return [320 + x * k, 346 - k * (0.82 * y + 0.57 * h)]
  }
  const world = (x, y) => [me[0] + cs * x + sn * y, me[1] - sn * x + cs * y]
  const ground = (x, y) => cameraPoint(x, y, (heightAt(...world(x, y)) - z0) * relief)
  function local(p) {
    let dx = p[0] - me[0],
      dy = p[1] - me[1]
    return [dx * cs - dy * sn, dx * sn + dy * cs]
  }
  const P = (p) => ground(...local(p))
  clipMap(() => {
    for (let j = 19; j >= 0; j--) {
      let y = range * (j / 17 - 0.08),
        w = range * (0.48 + j * 0.028)
      let a = samples(38, (t) => ground((2 * t - 1) * w, y))
      let poly = a.concat([
        [a.at(-1)[0], 670],
        [a[0][0], 670],
      ])
      knockout(() => path(poly, 1, [], true))
      alpha(j % 4 ? 0.34 : 0.54, () => path(a, j % 4 ? 1.65 : 2.2))
    }
    alpha(0.23, () => {
      for (let j = -11; j <= 11; j++)
        path(
          samples(30, (t) => ground((j * range) / 19, (t * 1.1 - 0.08) * range)),
          1.5,
        )
    })
    for (let r of runs) {
      let seg = []
      function flush() {
        if (seg.length > 1) {
          knockout(() => path(seg, 9))
          alpha(0.84, () => path(seg, 4))
        }
        seg = []
      }
      for (let i = 1; i < r.points.length; i++)
        for (let j = 0; j <= 10; j++) {
          let p = lerp(r.points[i - 1], r.points[i], j / 10),
            [x, y] = local(p)
          if (y < -45 || y > range || Math.abs(x) > range * 0.83) flush()
          else seg.push(P(p))
        }
      flush()
    }
    // Average the ribbon over a few metres to avoid spikes at polyline joins.
    function center(d) {
      let margin = Math.min(19, d, total - d),
        p = along(d)
      if (margin <= 0) return p
      return lerp(p, lerp(along(d - margin), along(d + margin), 0.5), 0.54)
    }
    let l = [],
      r = []
    let d0 = Math.max(0, dist - 46),
      d1 = Math.min(total, dist + range)
    for (let d of samples(100, (t) => mix(d0, d1, t))) {
      let a = center(d - 10),
        b = center(d + 10),
        dir = Math.atan2(b[0] - a[0], b[1] - a[1])
      let point = center(d),
        [x, y] = local(point),
        h = (heightAt(...point) - z0) * relief
      let dx = Math.cos(dir - heading) * 17,
        dy = -Math.sin(dir - heading) * 17
      l.push(cameraPoint(x - dx, y - dy, h))
      r.push(cameraPoint(x + dx, y + dy, h))
    }
    let band = l.concat([...r].reverse())
    knockout(() => {
      path(band, 1, [], true)
      path(l, 12)
      path(r, 12)
    })
    alpha(0.26, () => path(band, 1, [], true))
    path(l, 5)
    path(r, 5)
    for (let d = Math.ceil((dist + 30) / 75) * 75; d < d1 - 15; d += 75) {
      let a = P(center(d)),
        b = P(center(d + 10)),
        s = cl(1 - (d - dist) / range, 0.4, 1)
      c.save()
      c.translate(...a)
      c.rotate(Math.atan2(b[0] - a[0], a[1] - b[1]))
      c.scale(s, s)
      path(
        [
          [-11, 5],
          [0, -5],
          [11, 5],
        ],
        4,
      )
      c.restore()
    }
    if (team)
      for (let [p, n] of members()) {
        let [x, y] = local(p)
        if (y > 45 && y < range && Math.abs(x) < range * 0.45) {
          let q = P(p)
          pin(q)
          tag([q[0] - 50, q[1]], n, 20)
        }
      }
    // Label at most two junctions. Leave the centre open for the trail.
    const placed = []
    for (const j of futureJunctions()) {
      if (j.d > d1 || j.d - dist < 12 || placed.length === 2) continue
      const [x, y] = P(j.pt)
      if (x < 20 || x > 620 || y < 70 || y > 390) continue
      const road = j.children[0] || j.contacts[0]
      if (!road) continue
      const side = x < 226 ? 1 : x > 414 ? -1 : road.side === '左侧' ? -1 : 1
      let w = side === 1 ? 524 : 116,
        v = cl(y - 27, 107, 343)
      if (placed.some((t) => t.w === w && Math.abs(t.v - v) < 87)) {
        if (x > 210 && x < 430) w = 640 - w
        else continue
      }
      placed.push({ w, v })
      const k = Math.sign(w - x)
      const label = fullName(road.run)
      const finger = w - 91 * k
      knockout(() =>
        path(
          [
            [x, y],
            [finger, v],
          ],
          6,
        ),
      )
      path(
        [
          [x, y],
          [finger, v],
        ],
        2.6,
      )
      dot(x, y, 5)
      c.clearRect(w - 89, v - 34, 178, 71)
      tx(w, v - 5, label, label.length > 6 ? 23 : 25, 'center')
      tx(w, v + 25, (road.role || '分出') + '   ' + levels[road.run.grade], 21, 'center')
    }
    if (total - dist < 20) {
      icon(320, 210, 'flag', 2.1)
      tag([320, 278], total - dist < 1 ? '抵达终点' : '即将抵达', 30)
    }
    pin([320, 346], true, direction(dist) - heading)
  })
  headerMap(fullName(mainRun) + ' · ' + levels[mainRun.grade], speed + ' km/h')
  lowerMap()
}
function terrainView() {
  if (view === 0) freeSki()
  else if (view === 5) profile()
  else overview()
}
