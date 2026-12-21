// This isolated layout fixture never enters the resort graph or playback.
function exampleFork(distance) {
  const current = { name: '雪松道', grade: mainRun.grade }
  const exits = [
    ['白桦道', 1, 'D', -1.15],
    ['月光道', 2, 'E', -0.4],
    ['云岭道', 3, 'H', 0.37],
    ['飞雪道', 2, 'J', 1.24],
  ].map(([name, grade, lift, yaw]) => ({ run: { name, grade }, yaw, lifts: [{ name: lift }] }))
  const forkY = 310 - distance * 0.91
  const roads = exits.map(({ run, yaw }) => {
    const samples = Array.from({ length: 91 }, (_, i) => {
      const s = i * 4
      const x = s * Math.sin(yaw) + 0.00065 * s * s * Math.sign(yaw)
      const y = s * Math.cos(yaw) + Math.sin(s * 0.025) * 4
      const q = [320 + x, forkY - y]
      q.station = s
      if (!i) q.joinId = 0
      return { q, s, i, d: s + distance }
    })
    return { run, lines: [samples.map((a) => a.q)], samples, near: distance }
  })
  const start = Object.assign([320, forkY], { joinId: 0, station: 0 })
  roads.push({
    run: mainRun,
    near: 0,
    lines: [[start, Object.assign([320, 430], { station: 430 - forkY })]],
    samples: [{ q: start }],
  })
  return { exits, current, roads, d: dist + distance }
}
function showForkExample() {
  const canvas = $('forkCanvas'),
    ctx = canvas.getContext('2d')
  const distance = Number($('exampleRange').value)
  $('exampleMetres').textContent = metres(distance)
  // Use the same single-eye renderer, then restore the live frame verbatim.
  const saved = c.getImageData(0, 0, 640, 480)
  const labels = visibleLabels,
    frame = lastLabelFrame,
    marks = teamMarks,
    liveLifts = liftMarks
  c.save()
  try {
    c.clearRect(0, 0, 640, 480)
    lastLabelFrame = null
    freeSki(exampleFork(distance))
    ctx.clearRect(0, 0, 640, 480)
    ctx.drawImage(C, 0, 0)
  } finally {
    c.restore()
    c.putImageData(saved, 0, 0)
    visibleLabels = labels
    lastLabelFrame = frame
    teamMarks = marks
    liftMarks = liveLifts
  }
}
$('tryFour').onclick = () => {
  if (playing) toggle()
  showForkExample()
  $('forkExample').showModal()
}
$('exampleRange').oninput = showForkExample
