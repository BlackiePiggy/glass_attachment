const levels = ['未分级', '初级', '中级', '高级', '高级']
const levelSigns = ['?', '●', '■', '◆', '◆']
const shortName = (r) => r.name.match(/^D\d+/)?.[0] || r.name
const fullName = (r) => r.name.replace(/^([DH]\d+)(?=[^\d（])/, '$1 ')
const rated = (r) => levelSigns[r.grade] + ' ' + levels[r.grade]
function angleFrom(incoming, p, q) {
  const a = Math.atan2(q[0] - p[0], q[1] - p[1]) - Math.atan2(p[0] - incoming[0], p[1] - incoming[1])
  return Math.atan2(Math.sin(a), Math.cos(a))
}
const remaining = (j) => Math.max(0, Math.round(j.d - dist))
const futureJunctions = () => junctions.filter((j) => j.d >= dist - 0.05)
const nextFork = () => forks.find((j) => j.d >= dist - 0.05)
const eventName = (j) => (j.children[0] || j.contacts[0]).run.name
const metresAhead = (j) => (remaining(j) < 2 ? '路口处' : metres(remaining(j)))
function listRoads() {
  const rows = []
  for (const j of futureJunctions()) {
    for (const e of j.exits) if (e.run !== j.arriving) rows.push({ ...e, role: e.side + '分出', j })
    for (const e of j.contacts) rows.push({ ...e, j })
  }
  return rows
}
function levelMark(x, y, grade, s = 11) {
  if (grade === 1) dot(x, y, s)
  else if (grade === 2) c.fillRect(x - s, y - s, 2 * s, 2 * s)
  else if (grade >= 3) {
    const u = 1.3 * s
    path(
      [
        [x, y - u],
        [x + u, y],
        [x, y + u],
        [x - u, y],
      ],
      1,
      [],
      true,
    )
  } else tx(x, y + 7, '?', 24, 'center')
}
function gradeLabel(x, y, g, h = 28) {
  levelMark(x - h * 1.15, y - h * 0.36, g, h * 0.32)
  tx(x + h * 0.43, y, levels[g] || '未分级', h, 'center')
}
function roadLabel(x, y, r) {
  let code = pisteCode(r),
    name = r.name.slice(code.length)
  if (!name) {
    tx(x, y, code, code.length > 4 ? 31 : 44, 'center', 700)
    return
  }
  c.font = '700 49px "DIN Alternate",Arial,sans-serif'
  const a = c.measureText(code).width,
    w = a + 13 + name.length * 33
  tx(x - w / 2, y, code, 49, 'left', 700)
  tx(x - w / 2 + a + 13, y - 2, name, 33)
}
function routeHead(text, value) {
  icon(45, 38, 'mount', 0.96)
  tx(77, 49, text, 28)
  tx(607, 51, value, 38, 'right', 700)
  alpha(0.65, () => ln(28, 73, 612, 73, 2))
}
function compactRow(y, e, top = false) {
  alpha(top ? 1 : 0.87, () => {
    tx(28, y, metresAhead(e.j), 27)
    tx(164, y, e.role, 25)
    tx(305, y, fullName(e.run), 25)
    gradeLabel(563, y, e.run.grade, 24)
  })
}
function nearby() {
  const rows = listRoads()
  routeHead(pisteCode(mainRun) + ' / 周边雪道', '已滑 ' + metres(Math.round(dist)))
  if (!rows.length) return atBottom()
  alpha(0.8, () => {
    tx(28, 114, '沿线距离', 20)
    tx(164, 114, '关系', 20)
    tx(305, 114, '雪道', 20)
    tx(563, 114, '难度', 20, 'center')
  })
  rows.slice(0, 4).forEach((e, i) => {
    compactRow(170 + i * 66, e, i === 0)
    if (i < 3) alpha(0.36, () => ln(28, 192 + i * 66, 612, 192 + i * 66, 1.5))
  })
  alpha(0.68, () => ln(28, 401, 612, 401, 2))
  tx(30, 448, '当前   ' + fullName(mainRun), 27)
  gradeLabel(555, 448, mainRun.grade, 26)
}
function atBottom() {
  icon(320, 175, 'flag', 2.2)
  tx(320, 260, dist > total - 2 ? '抵达终点' : '前方无已标注岔路', 34, 'center')
  tx(320, 330, fullName(mainRun) + '    ' + metres(Math.round(total - dist)), 27, 'center')
}
function forkGuide() {
  const j = nextFork(),
    rows = listRoads()
  if (!j) {
    if (!rows.length) {
      routeHead(fullName(mainRun), levels[mainRun.grade])
      return atBottom()
    }
    const first = rows[0],
      same = rows.filter((e) => e.j === first.j)
    routeHead('前方' + first.role, metresAhead(first.j))
    same.slice(0, 2).forEach((e, i) => {
      roadLabel(320, 155 + 122 * i, e.run)
      gradeLabel(320, 204 + 122 * i, e.run.grade, 30)
    })
    tx(320, 377, '无已标注的分出线', 24, 'center')
    alpha(0.65, () => ln(28, 403, 612, 403))
    tx(30, 449, '当前   ' + fullName(mainRun), 27)
    gradeLabel(555, 449, mainRun.grade, 26)
    return
  }
  const d = remaining(j)
  routeHead(pisteCode(j.arriving) + ' / 前方分岔', metresAhead(j))
  // The diagram encodes lateral order, not a steering angle.
  const centers = j.exits.length === 2 ? [158, 482] : [107, 320, 533]
  for (let k = 0; k < j.exits.length; k++) {
    let e = j.exits[k],
      x = centers[k],
      selected = e === j.planned
    alpha(selected ? 1 : 0.93, () => {
      c.save()
      c.translate(x, 135)
      if (j.exits.length > 2) c.scale(0.78, 0.82)
      roadLabel(0, 0, e.run)
      c.restore()
      gradeLabel(x, 181, e.run.grade, 30)
      const dir = Math.sign(x - 320)
      const tip = x + dir * -24
      c.beginPath()
      c.moveTo(320, 335)
      c.bezierCurveTo(320, 296, tip, 285, tip, 228)
      c.lineWidth = selected ? 15 : 5
      c.stroke()
      if (selected)
        path(
          [
            [tip, 201],
            [tip - 24, 242],
            [tip, 233],
            [tip + 24, 242],
          ],
          1,
          [],
          true,
        )
      else
        path(
          [
            [tip - 15, 225],
            [tip, 210],
            [tip + 15, 225],
          ],
          5,
        )
      tx(x + dir * 60, 250, e.side, 27, 'center')
    })
  }
  const y = 377 - 43 * (1 - cl(d / 120, 0, 1))
  ln(320, 328, 320, y, 14)
  knockout(() => dot(320, y, 22))
  path(
    [
      [320, y - 20],
      [338, y + 15],
      [320, y + 7],
      [302, y + 15],
    ],
    1,
    [],
    true,
  )
  tx(j.planned.side === '左侧' ? 141 : 499, 355, '回放 ' + pisteCode(j.planned.run), 28, 'center')

  alpha(0.63, () => ln(28, 407, 612, 407, 2))
  const related = j.contacts[0] || null
  if (related) {
    tx(28, 452, '同一处' + related.role + '    ' + fullName(related.run), 25)
    gradeLabel(561, 452, related.run.grade, 24)
  } else {
    const next = rows.find((e) => e.j !== j)
    if (next) compactRow(452, next)
    else tx(30, 452, '距终点  ' + metres(Math.round(total - dist)), 25)
  }
}
let previousRoads = '',
  autoFork = false
function roadPanel() {
  let on = page >= 20
  $('forkPanel').hidden = !on
  if (!on) return
  let j = nextFork(),
    rows = listRoads()
  const key = [gps, page, j?.i, rows.map((e) => e.j.i)].join('/')
  if (previousRoads !== key) {
    previousRoads = key
    $('roadList').replaceChildren()
    $('forkTitle').textContent = !gps
      ? '定位失效 · 路口提示已暂停'
      : j
        ? '回放 ' + pisteCode(j.planned.run) + ' · ' + j.planned.side
        : '当前路段没有后续分岔记录'
    if (gps)
      for (const e of rows.slice(0, 4)) {
        const b = document.createElement('button')
        const label = e.role.replace('侧分出', '侧出口')
        b.innerHTML = '<span></span><b></b><small></small><time></time>'
        b.children[0].textContent = label
        b.children[1].textContent = fullName(e.run)
        b.children[2].textContent = rated(e.run)
        b.onclick = () => jumpJunction(e.j)
        b.title = '预览这一处' + (e.j.exits.length ? '分岔' : '交会或汇入')
        $('roadList').append(b)
      }
  }
  Array.from($('roadList').children).forEach((b, k) => (b.lastChild.textContent = metresAhead(rows[k].j)))
  for (const b of $('forkStops').children) select(b, gps && +b.dataset.node === j?.i)
}
function jumpJunction(j) {
  let prev = junctions.filter((n) => n.d < j.d).at(-1)
  elapsed = timeAt(j.d - Math.min(80, (j.d - (prev?.d || 0)) * 0.72))
  playing = false
  off = false
  if (page < 20 || !j.exits.length) page = j.exits.length ? 20 : 21
  update()
}
function setupStops() {
  $('forkStops').replaceChildren()
  $('forkStops').parentElement.hidden = !forks.length
  for (const j of forks) {
    const b = document.createElement('button')
    b.dataset.node = j.i
    b.textContent = shortName(j.children[0].run)
    b.title = eventName(j) + '  ·  ' + rated(j.children[0].run)
    b.onclick = () => {
      page = 20
      jumpJunction(j)
    }
    $('forkStops').append(b)
  }
}
