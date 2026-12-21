const $ = (s) => document.getElementById(s),
  C = $('hud'),
  c = C.getContext('2d'),
  G = '#73ff85',
  tau = 2 * Math.PI
// All display layers share the same geometry in both palettes.
let palette = 1,
  rgb = true
const inks = {
  text: '#f6fcff',
  mesh: '#b5d7ef',
  accent: '#63eaff',
  route: '#ffdb42',
  mate: '#df95ff',
  success: '#5aff9a',
  warning: '#ff615d',
  blue: '#469cff',
  critical: '#ff685a',
}
function ink(name) {
  c.strokeStyle = c.fillStyle = rgb ? inks[name] : G
}
function paint(name, f) {
  c.save()
  ink(name)
  f()
  c.restore()
}
function gradeInk(grade) {
  return ['mesh', 'success', 'blue', 'critical', 'critical'][grade] || 'mesh'
}
function trailInk(label) {
  let ref = label.split(' ')[0]
  if (!/^D\d+$/.test(ref)) return 'text'
  let trail = runs.find((r) => r.name.match(/^D\d+/)?.[0] === ref)
  return gradeInk(trail?.grade)
}
const names = [
  '滑行速览',
  '运动仪表盘',
  '队友讲话',
  '按住发言',
  '二维雪道图',
  '三维地形图',
  '队友位置',
  '队伍集合',
  '乘坐缆车',
  '单趟成绩',
  '今日统计',
  '循环录像',
  '运动相机',
  '事件锁定',
  '保存地点',
  '定位状态',
  '队伍离线',
  '定位失效',
  '队内求助',
  '快捷设置',
]
const pi = Math.PI,
  rad = (d) => (d * pi) / 180,
  cl = (x, l, h) => Math.max(l, Math.min(h, x))
function alpha(a, f) {
  c.save()
  c.globalAlpha *= a
  f()
  c.restore()
}
function tx(x, y, s, h = 24, a = 'left', w = 600) {
  c.font = w + ' ' + h + 'px "DIN Alternate","Arial","PingFang SC",sans-serif'
  c.textAlign = a
  c.fillText(s, x, y)
}
function path(p, w = 2, d = [], fill = false) {
  c.beginPath()
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.lineWidth = w
  c.setLineDash(d)
  if (fill) c.fill()
  else c.stroke()
  c.setLineDash([])
}
function ln(x, y, u, v, w = 2, d = []) {
  path(
    [
      [x, y],
      [u, v],
    ],
    w,
    d,
  )
}
function arc(x, y, r, a = 0, b = 360, w = 2, fill = false) {
  c.beginPath()
  c.arc(x, y, r, rad(a), rad(b))
  c.lineWidth = w
  fill ? c.fill() : c.stroke()
}
function dot(x, y, r) {
  arc(x, y, r, 0, 360, 0, true)
}
function box(x, y, w, h, r = 5, l = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.lineWidth = l
  c.stroke()
}
function diamond(x, y, r = 9) {
  path(
    [
      [x, y - r],
      [x + r, y],
      [x, y + r],
      [x - r, y],
      [x, y - r],
    ],
    3,
  )
}
function icon(x, y, n, s = 1) {
  c.save()
  ink(
    {
      warn: 'warning',
      people: 'mate',
      person: 'mate',
      mic: 'mate',
      flag: 'route',
      pin: 'route',
      lock: 'route',
      mark: 'success',
      rec: 'critical',
    }[n] || 'accent',
  )
  c.translate(x, y)
  c.scale(s, s)
  if (n === 'mount') {
    path(
      [
        [-18, 12],
        [-4, -12],
        [10, 12],
        [-18, 12],
      ],
      2.8,
    )
    path(
      [
        [2, -2],
        [9, -9],
        [20, 12],
        [10, 12],
      ],
      2.8,
    )
    path([
      [-11, 0],
      [-5, 2],
      [-2, -1],
      [4, 2],
    ])
  }
  if (n === 'mic') {
    box(-6, -15, 12, 20, 6, 3)
    arc(0, 0, 11, 0, 180, 3)
    ln(0, 11, 0, 16, 3)
    ln(-5, 16, 5, 16, 3)
  }
  if (n === 'pin') {
    arc(0, -4, 11, 145, 395, 3)
    path(
      [
        [-9, 2],
        [0, 16],
        [9, 2],
      ],
      3,
    )
    dot(0, -4, 3.5)
  }
  if (n === 'flag') {
    path(
      [
        [-9, 15],
        [-9, -14],
        [12, -8],
        [-9, 1],
      ],
      3,
    )
  }
  if (n === 'person') {
    arc(0, -7, 6, 0, 360, 3)
    arc(0, 15, 13, 190, 350, 3)
  }
  if (n === 'people') {
    icon(-4, 0, 'person', 0.89)
    arc(9, -6, 5, -90, 75, 2.6)
    arc(7, 12, 12, -77, -6, 2.6)
  }
  if (n === 'clock') {
    arc(0, 0, 14, 0, 360, 3)
    path(
      [
        [0, -8],
        [0, 0],
        [7, 4],
      ],
      3,
    )
  }
  if (n === 'sat') {
    arc(0, 0, 11)
    dot(0, 0, 4)
    for (let i = 0; i < 4; i++) {
      ln(0, 8, 0, 17, 3)
      c.rotate(pi / 2)
    }
  }
  if (n === 'rec') {
    box(-17, -10, 23, 20, 4, 3)
    path(
      [
        [6, -3],
        [16, -9],
        [16, 9],
        [6, 3],
      ],
      3,
    )
  }
  if (n === 'lift') {
    ln(-19, -10, 18, -17, 3)
    ln(-2, -14, 0, -5, 3)
    box(-13, -5, 26, 19, 6, 3)
    ln(-13, 5, 13, 5)
    ln(0, -5, 0, 5)
  }
  if (n === 'lock') {
    box(-12, -1, 24, 17, 3, 3)
    arc(0, -3, 8, 180, 360, 3)
    ln(-8, -3, -8, 0)
    ln(8, -3, 8, 0)
    dot(0, 7, 2)
  }
  if (n === 'mark') {
    path(
      [
        [-11, 0],
        [-3, 9],
        [14, -10],
      ],
      4,
    )
  }
  if (n === 'warn') {
    path(
      [
        [0, -16],
        [16, 12],
        [-16, 12],
        [0, -16],
      ],
      3,
    )
    ln(0, -6, 0, 2, 3)
    dot(0, 7, 1.7)
  }
  if (n === 'gear') {
    arc(0, 0, 10, 0, 360, 3)
    dot(0, 0, 3)
    for (let i = 0; i < 8; i++) {
      ln(0, -11, 0, -15, 4)
      c.rotate(pi / 4)
    }
  }
  if (n === 'map') {
    path(
      [
        [-15, -9],
        [-5, -14],
        [5, -9],
        [15, -14],
        [15, 9],
        [5, 14],
        [-5, 9],
        [-15, 14],
        [-15, -9],
      ],
      2.8,
    )
    ln(-5, -14, -5, 9)
    ln(5, -9, 5, 14)
  }
  c.restore()
}
function bat(x, y, p) {
  box(x, y - 9, 39, 18, 4, 2.6)
  c.fillRect(x + 42, y - 4, 3, 8)
  c.fillRect(x + 4, y - 5, (31 * p) / 100, 10)
}
function metric(x, y, n, a, u) {
  paint('accent', () => tx(x, y, n, 21))
  tx(x, y + 49, a, 41)
  let m = c.measureText(a).width
  tx(x + m + 9, y + 47, u, 20)
}
function plot(x, y, w, h, arr) {
  for (let j = 0; j < 3; j++) alpha(0.45, () => ln(x, y - (h * j) / 2, x + w, y - (h * j) / 2, 1.5, [4, 7]))
  ink('accent')
  path(
    arr.map((v, i) => [x + (i * w) / (arr.length - 1), y - (h * v) / 70]),
    3,
  )
  paint('route', () => dot(x + w, y - (h * arr.at(-1)) / 70, 5))
  ink('text')
}
function lineItem(y, n, v, sub) {
  tx(42, y, n, 26)
  paint('accent', () => tx(365, y, v, 28, 'right'))
  tx(600, y, sub, 22, 'right')
  alpha(0.37, () => ln(36, y + 25, 604, y + 25, 1.4))
}
function msg(i, title, s1, s2) {
  icon(320, 150, i, 1.9)
  paint({ warn: 'warning', mark: 'success', pin: 'route', lock: 'route' }[i] || 'accent', () => {
    arc(320, 150, 55)
    tx(320, 269, title, 38, 'center')
  })
  tx(320, 322, s1, 26, 'center')
  tx(320, 372, s2, 22, 'center')
}
