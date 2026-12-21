const assert = require('node:assert/strict')

module.exports = async function checkRoutes(p) {
  const previous = await p.evaluate(() => [dist, elapsed, alt])
  await p.click('#mode button:nth-child(2)')
  await p.locator('#hud').scrollIntoViewIfNeeded()
  const point = await p.evaluate(() => {
    const a = liftMarks.find((m) => pisteCode(m.exit.run) === 'D15').arrow
    const r = C.getBoundingClientRect()
    return { x: (a.x * r.width) / 640, y: (a.y * r.height) / 480 }
  })
  await p.locator('#hud').click({ position: point })
  assert(await p.evaluate(() => pisteCode(approachingFork(dist).planned.run) === 'D15'))
  assert(
    await p.evaluate(
      ([d, t, h]) => Math.abs(dist - d) < 0.01 && Math.abs(elapsed - t) < 0.01 && alt === h,
      previous,
    ),
  )
  await p.locator('#exitChoices button').first().click()
  assert(await p.evaluate(() => currentTrip === presets[0]))
  await p.click('#nextCourse')
  assert(await p.evaluate(() => mainRun.name.startsWith('D15') && legs.length === 5))
  await p.locator('#legs button').nth(2).click()
  assert(await p.evaluate(() => pisteCode(mainRun) === 'D12' && !playing))
  await p.click('#prevCourse')
  assert(await p.evaluate(() => currentTrip === presets[0]))
  await p.selectOption('#course', '13')
  await p.click('#replayCourse')
  assert(await p.evaluate(() => playing && dist < 40 && pisteCode(mainRun) === 'H10'))
  await p.click('#play')
  await p.evaluate(() => {
    const ids = new Set()
    for (const [idx, trip] of presets.entries()) {
      switchCourse(idx)
      const signature = trip.edges.map((e) => downhill.edges.indexOf(e)).join(',')
      if (ids.has(signature)) throw Error('duplicate itinerary')
      ids.add(signature)
      if (
        !trip.edges.every(
          (edge, i) => edge.from.z > edge.to.z && (!i || exitsAfter(trip.edges[i - 1]).includes(edge)),
        )
      )
        throw Error('invalid route ' + idx)
      if (
        !(
          drop > 0 &&
          total > 500 &&
          distance.at(-1) === total &&
          +$('seek').max === total &&
          $('tripTime').textContent === mmss(duration)
        )
      )
        throw Error('clock ' + idx)
      if (!chain.every((s, k) => hyp(along(s), route[k]) < 0.01)) throw Error('anchor ' + idx)
      for (const l of legs) {
        elapsed = timeAt(l.d)
        sample()
        transport()
        draw()
        if (
          mainRun !== l.run ||
          hyp(me, route[l.i]) > 0.01 ||
          visibleLabels.some((label) => label.run === mainRun)
        )
          throw Error('leg ' + idx)
      }
      for (const v of [1, 2, 3, 4, 5, 0]) {
        view = v
        draw()
      }
      for (const t of [0, duration * 0.33, duration * 0.66, duration]) {
        elapsed = t
        sample()
        draw()
        if (!Number.isFinite(alt + speed + dist)) throw Error('telemetry ' + idx)
      }
      if (hyp(me, end) > 0.01 || speed !== 0) throw Error('end ' + idx)
      for (const [k, j] of forks.entries()) {
        for (const e of j.exits) {
          if (e === j.planned || !finishDescent(e.edge)) continue
          setCourse(trip)
          rebuildClock()
          const current = forks[k]
          const choice = current.exits.find((x) => x.edge === e.edge)
          elapsed = timeAt(current.d - Math.min(55, (current.d - (forks[k - 1]?.d ?? 0)) * 0.55))
          sample()
          const saved = [...me],
            seconds = elapsed
          changeExit(current, choice)
          if (
            Math.abs(elapsed - seconds) > 0.01 ||
            hyp(me, saved) > 0.01 ||
            currentTrip.edges[j.step + 1] !== e.edge
          )
            throw Error('reroute jumped ' + [idx, k, e.run.name])
          if (distance.some((d, i) => i && d <= distance[i - 1])) throw Error('non-monotone replay')
          elapsed = timeAt(j.d + 1)
          sample()
          if (mainRun !== e.run) throw Error('wrong exit ' + idx)
        }
      }
    }
    switchCourse(0)
  })
  await p.click('#mode button:first-child')
}
