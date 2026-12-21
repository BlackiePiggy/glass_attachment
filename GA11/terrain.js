const variants = [
  ['顺坡前视', '沿 D14 的方向看前方约 500 米。双线是青云大道，细线是相邻雪道。'],
  ['等高线沙盘', '北大湖全景，等高距 50 米。粗线为 D14，虚线为主要索道。'],
  ['山脊切片', '分层绘制大顶子山一侧的山坡，亮线为青云大道。'],
  ['立体雪道网', '从侧上方看 D14 和邻近雪道的连接关系。虚线为索道。'],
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
function clipMap(f) {
  c.save()
  c.beginPath()
  c.rect(10, 65, 620, 345)
  c.clip()
  f()
  c.restore()
}
function pin(p, self = false, dir = 0) {
  c.save()
  ink(self ? 'text' : 'mate')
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
  paint(/阿林|小宇/.test(s) ? 'mate' : trailInk(s), () => tx(x, y + h * 0.35, s, h, 'center', 650))
}
function headerMap(title, sub) {
  ink('text')
  icon(42, 34, 'mount')
  tx(76, 45, title, 29)
  tx(612, 45, sub, 27, 'right')
  ink('mesh')
  alpha(0.54, () => ln(26, 61, 614, 61))
}
function lowerMap() {
  alpha(0.58, () => ln(26, 417, 614, 417))
  ink('text')
  tx(28, 460, metres(alt), 31)
  ink('route')
  tx(317, 458, '剩余 ' + ((total - dist) / 1000).toFixed(2) + ' km', 26, 'center')
  ink('text')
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
    area = wide ? [-1260, 4810, -520, 2260] : [-660, 1440, -295, 2060]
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
    flat ? 'D14  /  雪道图' : wide ? '北大湖  /  全景' : variants[view][0],
    flat ? (online ? '北向上' : '离线地图') : 'D14  青云大道',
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
          const x = -780 + 201 * i,
            y = -250 + 210 * i
          path([P([x, -250, 500]), P([x, 2060, 500])], 1.5)
          path([P([-780, y, 500]), P([1470, y, 500])], 1.5)
        }
      })
      alpha(0.5, () =>
        route.forEach(([x, y], i) => {
          if (i % 4 === 0) path([P([x, y]), P([x, y, 500])], 1.6, [3, 5])
        }),
      )
    }
    if (flat || view !== 4) {
      for (const r of wide ? runs : subs) {
        if (wide && r.points.length < 10) continue
        let line = r.points.map(P)
        knockout(() => path(line, 6))
        paint(gradeInk(r.grade), () => alpha(wide ? 0.85 : 0.94, () => path(line, wide ? 2.7 : 3.8)))
      }
      if (flat || view !== 2)
        for (let r of lifts.filter((l) =>
          (wide ? ['D', '大G', 'B', 'C', 'E', 'H'] : ['大G', 'G', 'H', 'K']).includes(l.name),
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
    paint('route', () => path(line, wide ? 7 : 9))
    if (!flat && view === 3) knockout(() => path(line, 3.5))
    if (wide) {
      tag([P(runs[0].points[0])[0] + 20, P(runs[0].points[0])[1] - 21], '南楼山')
      tag([P(start)[0] - 66, P(start)[1] - 18], '大顶子山')
      tag([P(end)[0] + 64, P(end)[1] + 16], '山脚')
    } else if (flat || view === 3) {
      for (const [i, n, dx, dy] of [
        [10, 'D9', 44, 4],
        [28, 'D15', flat ? -52 : 53, -16],
        [32, 'D16', -53, 20],
        [49, 'D11', 28, -23],
      ]) {
        let [x, y] = P(route[i])
        dot(x, y, 5)
        if (hyp([x + dx, y + dy], P(me)) > 52) tag([x + dx, y + dy], n, 20)
      }
    }
    if (team && !wide)
      for (let [p, n] of members()) {
        let [x, y] = P(p)
        if (!flat && view === 4) {
          let m = [x + (p === lin ? 85 : -85), y + (p === lin ? -50 : 48)]
          paint('mate', () => path([[x, y], m], 2, [5, 4]))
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
      ink('text')
      tx(448, 128, '青云大道', 31)
      tx(448, 182, speed + ' km/h', 32)
      if (team)
        members().forEach(([p, n], i) => {
          paint('mate', () => tx(448, 233 + i * 86, n, 23))
          tx(448, 269 + i * 86, metres(distanceTo(p)), 28)
        })
      else tx(448, 268, online ? '队友隐藏' : '队伍离线', 26)
    }
  })
  lowerMap()
}
function profile() {
  headerMap('D14  /  纵剖面', Math.round(progress * 100) + ' %')
  const P = (d) => [50 + (540 * d) / total, 368 - ((heightAt(...along(d)) - elevation(end)) * 245) / drop]
  alpha(0.36, () => {
    for (let i = 0; i < 5; i++) ln(50, 123 + 61 * i, 590, 123 + 61 * i, 1.6, [5, 7])
  })
  let whole = samples(180, (t) => P(total * t))
  ink('accent')
  alpha(0.13, () => path([...whole, [590, 372], [50, 372]], 1, [], true))
  path(
    samples(90, (t) => P(t * dist)),
    4,
    [7, 8],
  )
  ink('route')
  path(
    samples(110, (t) => P(dist + (total - dist) * t)),
    7,
  )
  ink('text')
  for (let i of [10, 28, 32, 49]) {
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
  ink('mesh')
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
    for (let r of subs) {
      let seg = []
      function flush() {
        if (seg.length > 1) {
          knockout(() => path(seg, 9))
          paint(gradeInk(r.grade), () => alpha(0.97, () => path(seg, 5)))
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
    ink('route')
    alpha(0.3, () => path(band, 1, [], true))
    path(l, 5)
    path(r, 5)
    ink('text')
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
    const n = nextStop()
    if (n.d <= d1 && n.d - dist > 20) {
      let [x, y] = P(n.p)
      if (x > 5 && x < 635 && y > 70) {
        ink(trailInk(n.name))
        let side = x < 410 ? 1 : -1
        path(
          [
            [x, y],
            [x + side * 38, y - 42],
            [x + side * 79, y - 42],
          ],
          2.5,
        )
        dot(x, y, 6)
        tag([x + side * 113, y - 42], n.name, 26)
      }
    }
    if (total - dist < 20) {
      icon(320, 210, 'flag', 2.1)
      tag([320, 278], total - dist < 1 ? '抵达山脚' : '即将抵达', 30)
    }
    pin([320, 346], true, direction(dist) - heading)
  })
  headerMap('D14  青云大道', speed + ' km/h')
  lowerMap()
}
function terrainView() {
  if (view === 0) follow()
  else if (view === 5) profile()
  else overview()
}
