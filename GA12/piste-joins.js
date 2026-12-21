// Index shared source vertices before projection. Apparent crossings
// elsewhere on the map keep a narrow separation between the two strokes.
const sharedPisteNodes = (() => {
  const groups = new Map()
  for (const road of linework) {
    const vertices = new Set(road.run.points.map((p) => p.join(',')))
    for (const sample of road.pts) {
      const key = sample.p.join(',')
      if (!vertices.has(key)) continue
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push({ road, sample })
    }
  }
  const result = []
  for (const group of groups.values()) {
    if (new Set(group.map((a) => a.road)).size < 2) continue
    for (const { sample } of group) sample.joinId = result.length
    result.push(group[0].sample.p)
  }
  return result
})()
// Retain the original terrain between traces at a projected crossover.
// Only the actual tread may mask the hillshade, never a wider casing.
const beneath = document.createElement('canvas')
beneath.width = 640
beneath.height = 480
const underInk = beneath.getContext('2d')
underInk.lineJoin = underInk.lineCap = 'round'
function drawCoreNetwork(roads) {
  underInk.globalCompositeOperation = 'copy'
  underInk.drawImage(C, 0, 0)
  underInk.globalCompositeOperation = 'destination-out'
  c.clearRect(0, 0, 640, 480)
  const nodes = new Map()
  const rim = lineGrades.core[0][0][0]
  const inner = lineGrades.core[1][1][0]
  const mid = lineGrades.core[1][2][1]
  // Fixed draw order prevents the nearest track switching at a crossover.
  const ordered = roads.slice().sort((a, b) => runs.indexOf(a.run) - runs.indexOf(b.run))
  for (const { run, lines } of ordered) {
    for (const seg of lines) {
      // Separate crossing lines on the transparent track layer alone.
      knockout(() => path(seg, run.grade ? rim + 4 : 4))
      if (run.grade) {
        underInk.beginPath()
        underInk.moveTo(...seg[0])
        for (let i = 1; i < seg.length; i++) underInk.lineTo(...seg[i])
        underInk.lineWidth = rim - 1
        underInk.stroke()
      }
      pisteStroke(seg, run.grade)
      if (!run.grade) continue
      for (let i = 0; i < seg.length; i++) {
        const q = seg[i]
        if (q.joinId === undefined) continue
        if (!nodes.has(q.joinId)) nodes.set(q.joinId, { q, arms: [] })
        nodes.get(q.joinId).arms.push({ seg, i, grade: Math.min(run.grade, 3) })
      }
    }
  }
  for (const { q, arms } of nodes.values()) {
    if (arms.length < 2) continue
    // Join all sides of a fork first, then carve the interiors as a group.
    // A later outline can never run across the mouth of the previous branch.
    c.save()
    c.beginPath()
    c.arc(...q, 14, 0, tau)
    c.clip()
    const outline = new Path2D()
    const cores = new Path2D()
    const fills = [null, new Path2D(), new Path2D()]
    for (const { seg, i, grade } of arms) {
      let a = i,
        b = i
      while (a > 0 && hyp(q, seg[a]) < 22) a--
      while (b < seg.length - 1 && hyp(q, seg[b]) < 22) b++
      const branch = new Path2D()
      branch.moveTo(...seg[a])
      for (let k = a + 1; k <= b; k++) branch.lineTo(...seg[k])
      outline.addPath(branch)
      if (grade > 1) cores.addPath(branch)
      if (grade < 3) fills[grade].addPath(branch)
    }
    // A single stroke per grade keeps the centre at the same brightness
    // as its approaches, even where several intermediate runs meet.
    c.lineWidth = rim
    c.stroke(outline)
    c.lineWidth = inner
    knockout(() => c.stroke(cores))
    alpha(mid, () => c.stroke(fills[2]))
    c.stroke(fills[1])
    c.restore()
  }
  c.save()
  c.globalCompositeOperation = 'destination-over'
  c.drawImage(beneath, 0, 0)
  c.restore()
}
