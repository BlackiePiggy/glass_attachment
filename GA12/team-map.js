// All team views use the same three simulated resort coordinates.
let teamView = 'ride',
  teamMarks = []
function teamSummary() {
  const summary = $('teamSummary')
  if (summary.hidden) return
  if (!gps || !online) {
    summary.textContent = !gps ? '本人定位失效' : '队伍离线'
    return
  }
  if (summary.childElementCount !== 3) {
    summary.replaceChildren()
    for (const [, name] of members()) {
      const cell = document.createElement('span')
      cell.textContent = name
      cell.dataset.name = name
      cell.append(document.createElement('b'))
      summary.append(cell)
    }
  }
  for (const [p, name] of members())
    summary.querySelector('[data-name="' + name + '"] b').textContent = metres(distanceTo(p))
}
const rideView = () => page === 6 && teamView === 'ride'
function setTeamView(v) {
  if (v === 'off') {
    showTeam = false
    view = 0
    go(5)
    return
  }
  teamView = v
  view = 0
  go(6)
}
function swapTeam() {
  setTeamView(page === 6 && teamView === 'pan' ? 'ride' : 'pan')
}

function annotRect(x, y, w, h, blocks) {
  const b = glyphBox([x, y], 0, w, h)
  if (
    x - w / 2 < 12 ||
    y - h / 2 < 67 ||
    x + w / 2 > 628 ||
    y + h / 2 > 408 ||
    blocks.some((a) => a.overlaps(b))
  )
    return
  blocks.push(b)
  return b
}
// Pick the nearest unoccupied position along the same screen edge.
// Moving a label to avoid another name never changes its arrow bearing.
function edgeMark(dx, dy, name, blocks) {
  const t = Math.min(
    280 / Math.max(0.0001, Math.abs(dx)),
    (dy > 0 ? 85 : 230) / Math.max(0.0001, Math.abs(dy)),
  )
  let x = 320 + t * dx,
    y = 310 + t * dy
  const side = Math.abs(x - 320) > 279
  const heading = Math.atan2(dy, dx)
  for (let i = 0; i < 32; i++) {
    const shift = Math.ceil(i / 2) * (i % 2 ? -1 : 1)
    const xx = cl(x + (side ? 0 : shift * 59), 40, 600)
    const yy = cl(y + (side ? shift * 27 : 0), 79, 396)
    const b = annotRect(xx, yy, 52, 20, blocks)
    if (!b) continue
    return { name, edge: true, heading, x: xx, y: yy, dir: dx > 0 ? 1 : -1 }
  }
}
function drawArrow(x, y, heading) {
  c.save()
  c.translate(x, y)
  c.rotate(heading)
  c.scale(0.7, 0.7)
  path(
    [
      [10, 0],
      [-8, -7],
      [-4, 0],
      [-8, 7],
    ],
    1,
    [],
    true,
  )
  c.restore()
}
function buddyDot(x, y, scale = 1) {
  knockout(() => dot(x, y, 13 * scale))
  arc(x, y, 9 * scale, 0, 360, 2.8 * scale)
  dot(x, y, 4.7 * scale)
}
function buddyLabel(q, blocks, w, h, preferred = []) {
  for (const [dx, dy] of [
    ...preferred,
    [0, -h / 2 - 15],
    [0, h / 2 + 15],
    [w / 2 + 15, 0],
    [-w / 2 - 15, 0],
  ]) {
    const hit = annotRect(q[0] + dx, q[1] + dy, w, h, blocks)
    if (hit) return hit
  }
  for (let r = 40; r < 350; r += 12)
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16
      const hit = annotRect(q[0] + r * Math.cos(a), q[1] + r * Math.sin(a), w, h, blocks)
      if (hit) return hit
    }
}
const nameWidth = 34,
  nameHeight = 18
function smallName(q, blocks) {
  return buddyLabel(q, blocks, nameWidth, nameHeight, [
    [0, -23],
    [0, 23],
    [31, 0],
    [-31, 0],
  ])
}
function nameAndDot(q, x, y, name) {
  if (hyp(q, [x, y]) > 32) ln(...q, x, y, 1.5)
  buddyDot(...q, 0.66)
  knockout(() => c.fillRect(x - nameWidth / 2, y - nameHeight / 2, nameWidth, nameHeight))
  tx(x, y + 5, name, 14, 'center', 650)
}
function projectBuddies(project, cs, sn, blocks) {
  const inside = [],
    outside = []
  for (const [p, name] of members()) {
    const q = project(p, heightAt(...p))
    const dx = p[0] - me[0],
      dy = p[1] - me[1]
    if (q && q[0] >= 22 && q[0] <= 618 && q[1] >= 78 && q[1] <= 397) {
      blocks.push(glyphBox(q, 0, 15, 15))
      inside.push({ name, q })
    } else {
      // Use the ground bearing even when the point projects behind the camera.
      outside.push([dx * cs - dy * sn, -(dx * sn + dy * cs), name])
    }
  }
  return { inside, outside }
}
function drawBuddies({ inside, outside }, blocks) {
  teamMarks = outside.map((a) => edgeMark(...a, blocks)).filter(Boolean)
  for (const { name, q } of inside) {
    const b = smallName(q, blocks)
    teamMarks.push({ name, edge: false, q, x: b.x, y: b.y })
  }
  for (const m of teamMarks) {
    const { x, y, name, edge, dir, heading, q } = m
    if (!edge) {
      nameAndDot(q, x, y, name)
    } else {
      knockout(() => c.fillRect(x - 26, y - 10, 52, 20))
      drawArrow(x + dir * 17, y, heading)
      tx(x - dir * 8, y + 5, name, 14, 'center', 650)
    }
  }
}

// Landmark registration from local east/north metres to the supplied
// illustrated 1515 x 1080 guide. The map is intentionally non-metric.
// Fit a smooth thin-plate spline, with the same transform for people and pistes.
const resortProject = (() => {
  const controls = [
    [4429, 1270, 134, 226],
    [3658, 975, 269, 262],
    [3397, 962, 314, 276],
    [3801, 2017, 116, 368],
    [2166, 1572, 438, 461],
    [1500, 1362, 562, 492],
    [1191, 1980, 566, 590],
    [1648, 394, 606, 356],
    [898, -18, 759, 316],
    [343, -37, 853, 332],
    [85, 403, 875, 400],
    [-1, 1215, 850, 526],
    [716, 2104, 636, 640],
    [534, 2373, 641, 692],
    [153, 2613, 698, 757],
    [-185, 2647, 755, 817],
    [-954, 1874, 966, 731],
    [-1544, 1180, 1127, 678],
  ].map(([x, y, u, v]) => [x / 1000, y / 1000, u, v])
  const n = controls.length
  function kernel(x, y, [a, b]) {
    const r = (x - a) ** 2 + (y - b) ** 2
    return r < 1e-10 ? 0 : r * Math.log(r)
  }
  const mat = controls.map(([x, y, u, v], i) => [
    ...controls.map((p, k) => kernel(x, y, p) + (i === k ? 0.025 : 0)),
    1,
    x,
    y,
    u,
    v,
  ])
  for (const f of [() => 1, (p) => p[0], (p) => p[1]]) mat.push([...controls.map(f), 0, 0, 0, 0, 0])
  for (let i = 0; i < n + 3; i++) {
    let best = i
    for (let k = i + 1; k < n + 3; k++) if (Math.abs(mat[k][i]) > Math.abs(mat[best][i])) best = k
    const row = mat[best]
    mat[best] = mat[i]
    mat[i] = row
    const pivot = row[i]
    for (let j = i; j < n + 5; j++) row[j] /= pivot
    for (let k = 0; k < n + 3; k++)
      if (k !== i) {
        const val = mat[k][i]
        for (let j = i; j < n + 5; j++) mat[k][j] -= val * row[j]
      }
  }
  return ([a, b]) => {
    const x = a / 1000,
      y = b / 1000
    let u = 0,
      v = 0
    for (let i = 0; i < n + 3; i++) {
      const r = i < n ? kernel(x, y, controls[i]) : i === n ? 1 : i === n + 1 ? x : y
      u += r * mat[i][n + 3]
      v += r * mat[i][n + 4]
    }
    return [22 + (u - 90) * 0.562, 109 + (v - 225) * 0.485]
  }
})()
let resortBase
function guideBase() {
  if (resortBase) {
    c.drawImage(resortBase, 0, 0)
    return
  }
  c.save()
  clipMap(() => {
    const lines = linework.map((r) =>
      r.pts.filter((p, i) => i % 3 === 0 || i === r.pts.length - 1).map((a) => resortProject(a.p)),
    )
    c.beginPath()
    for (const [a, b] of contours) {
      const [x, y] = resortProject(a)
      if (y < 102 || y > 396 || x < 19 || x > 620) continue
      c.moveTo(x, y)
      c.lineTo(...resortProject(b))
    }
    c.lineWidth = 1.2
    alpha(0.19, () => c.stroke())
    for (const r of lifts.filter((l) =>
      ['大G', 'B', 'H', 'E', 'K', 'D', 'A索', 'M', 'O', 'J'].includes(l.name),
    )) {
      const a = resortProject(r.points[0]),
        b = resortProject(r.points.at(-1))
      alpha(0.47, () => {
        path([a, b], 1.7, [5, 5])
        dot(...a, 3)
        dot(...b, 3)
      })
    }
    for (const line of lines) knockout(() => path(line, 5))
    alpha(0.68, () => {
      for (const line of lines) path(line, 2.3)
    })
  })
  c.restore()
  resortBase = document.createElement('canvas')
  resortBase.width = 640
  resortBase.height = 480
  resortBase.getContext('2d').drawImage(C, 0, 0)
}
function resortTeam() {
  guideBase()
  headerMap('北大湖  /  全景', speed + ' km/h')
  compass(trackHeading(dist))
  const self = resortProject(me)
  const blocks = [glyphBox(self, 0, 28, 28)]
  teamMarks = members().map(([p, name]) => {
    const q = resortProject(p)
    blocks.push(glyphBox(q, 0, 15, 15))
    return { name, q, edge: false }
  })
  for (const [p, title] of [
    [runs[0].points[0], '南楼山'],
    [originalRun.points[0], '大顶子山'],
    [end, '终点'],
  ]) {
    const q = resortProject(p)
    const b = buddyLabel(q, blocks, title.length * 20 + 16, 26, [[0, p === end ? 29 : -25]])
    if (b) tag([b.x, b.y], title, 19)
  }
  const { from, to } = trackHeading(dist),
    a = resortProject(from),
    b = resortProject(to)
  c.save()
  c.translate(...self)
  c.scale(0.4, 0.4)
  pin([0, 0], true, Math.atan2(b[0] - a[0], a[1] - b[1]))
  c.restore()
  for (const m of teamMarks) {
    const label = smallName(m.q, blocks)
    m.x = label.x
    m.y = label.y
    nameAndDot(m.q, m.x, m.y, m.name)
  }
  alpha(0.52, () => ln(26, 418, 614, 418))
  icon(44, 448, 'people', 0.82)
  tx(76, 458, '队友 ' + members().length + ' 人', 25)
  tx(612, 458, '海拔  ' + metres(alt), 26, 'right')
}
