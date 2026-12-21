let lastPreset = 0,
  lastBranch,
  shownLeg
function refreshRouteControls() {
  setupTimeline()
  setupCheckpoints()
  setupStops()
  setupFreeStops()
  previousRoads = ''
  lastBranch = lastLiftPanel = lastLabelFrame = shownLeg = null
  liftMarks = []
  visibleLabels = []
  const idx = presets.indexOf(currentTrip)
  const menu = $('course')
  $('courseGroup').textContent = currentTrip.group
  menu.querySelector('[value="custom"]')?.remove()
  if (idx < 0) menu.add(new Option('自选 · ' + currentTrip.name, 'custom'))
  else lastPreset = idx
  menu.value = idx < 0 ? 'custom' : String(idx)
  $('tripStats').textContent = (total / 1000).toFixed(2) + ' km　落差 ' + drop + ' m'
  $('tripTime').textContent = mmss(duration)
  $('legs').replaceChildren()
  for (const [i, leg] of legs.entries()) {
    const b = document.createElement('button')
    b.textContent = fullName(leg.run)
    b.title = levels[leg.run.grade] + ' · ' + metres(Math.round(leg.d)) + ' 处切入'
    b.onclick = () => {
      off = playing = false
      elapsed = timeAt(leg.d)
      update()
    }
    if (i) $('legs').append('›')
    $('legs').append(b)
  }
}
function switchCourse(index) {
  setCourse(presets[index])
  rebuildClock()
  // Start near the featured piste so routes with the same first leg
  // have distinct previews. The first chip always returns to metre zero.
  const focus = legs[currentTrip.focus]
  const limit = legs[legs.indexOf(focus) + 1]?.d ?? total
  const fork = forks.find((j) => j.d > focus.d + 25 && j.d < limit)
  const preview = fork
    ? Math.max(focus.d + 10, fork.d - 80)
    : focus.d + Math.min(95, (limit - focus.d) * 0.35)
  elapsed = timeAt(index === 0 ? chain[28] - 80 : preview)
  off = false
  refreshRouteControls()
  update()
}
function changeExit(j, exit) {
  if (approachingFork(dist) !== j || exit === j.planned) return
  const tail = finishDescent(exit.edge)
  if (!tail) return
  const edges = [...currentTrip.edges.slice(0, j.step + 1), ...tail]
  const same = presets.find((t) => t.edges.length === edges.length && t.edges.every((e, i) => e === edges[i]))
  const keep = dist
  setCourse(same || { name: fullName(exit.run) + ' 方向', group: currentTrip.group, edges })
  rebuildClock(elapsed)
  elapsed = timeAt(keep)
  refreshRouteControls()
  update()
}
function updateTrailLegend() {
  document.querySelector('.legend > span').textContent =
    page >= 20
      ? '粗箭头表示本趟回放路线'
      : (page === 5 && view === 0) || rideView()
        ? '箭头为滑行方向 · 自由选道'
        : '当前雪道  ' + fullName(mainRun) + ' · ' + levels[mainRun.grade]
}
function routeTransport() {
  if (activeLeg !== shownLeg) {
    shownLeg = activeLeg
    Array.from($('legs').children).forEach((b, i) => select(b, legs[i] === activeLeg))
    updateTrailLegend()
  }
  const j =
    !off && gps && !press && ((page === 5 && view === 0) || (rideView() && online)) && approachingFork(dist)
  $('branchRow').hidden = !j
  if (!j) {
    lastBranch = null
    return
  }
  $('branchRange').textContent = metresAhead(j)
  if (j === lastBranch) return
  lastBranch = j
  const group = $('exitChoices')
  group.replaceChildren()
  for (const e of j.exits) {
    const b = document.createElement('button')
    b.textContent = fullName(e.run)
    const available = finishDescent(e.edge)
    b.disabled = !available && e !== j.planned
    if (b.disabled) b.textContent += ' · 缺轨迹'
    b.title = b.disabled
      ? '后续轨迹不完整'
      : levels[e.run.grade] + ' · ' + (e === j.planned ? '当前回放出口' : '切换至这个出口')
    select(b, e === j.planned)
    b.onclick = () => changeExit(j, e)
    group.append(b)
  }
}
function setupCourses() {
  let group
  for (const [i, t] of presets.entries()) {
    if (group?.label !== t.group) {
      group = document.createElement('optgroup')
      group.label = t.group
      $('course').append(group)
    }
    group.append(new Option(t.name, String(i)))
  }
  $('course').onchange = (e) => {
    if (e.target.value !== 'custom') switchCourse(+e.target.value)
  }
  $('prevCourse').onclick = () => switchCourse((lastPreset + presets.length - 1) % presets.length)
  $('nextCourse').onclick = () => switchCourse((lastPreset + 1) % presets.length)
  $('replayCourse').onclick = restart
  refreshRouteControls()
}
// Convert the pointer from the browser's scaled, potentially letterboxed
// single-eye canvas back to display pixels. Never bind a stale arrow.
function exitAtPointer(event) {
  if ($('branchRow').hidden || mode === 3) return
  const rect = C.getBoundingClientRect()
  const scale = Math.min(rect.width / C.width, rect.height / C.height)
  if (!scale) return
  const q = [
    (event.clientX - rect.left - rect.width / 2) / scale + 320,
    (event.clientY - rect.top - rect.height / 2) / scale + 240,
  ]
  const j = approachingFork(dist)
  if (!j) return
  const hit = liftMarks
    .filter((m) => j.exits.includes(m.exit) && finishDescent(m.exit.edge))
    .flatMap((m) => [m.arrow, m.label].map((b) => ({ exit: m.exit, box: b, d: hyp(q, [b.x, b.y]) })))
    .filter((a) => a.box.contains(q, 6))
    .sort((a, b) => a.d - b.d)[0]
  if (hit) return { j, exit: hit.exit }
}
