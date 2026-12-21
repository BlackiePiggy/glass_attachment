const { chromium, webkit } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const safari = process.argv.includes('--webkit')
  const b = safari
    ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH })
    : await chromium.launch({ channel: 'chrome' })
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 980 } })
    p.setDefaultTimeout(6000)
    p.setDefaultNavigationTimeout(15000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url().split('?')[0])
    })
    await p.goto('file://' + process.cwd() + '/MYVU.html')
    const check = async (exp) => assert(await p.evaluate(exp), exp)
    const openPage = (i) => p.click('[data-page="' + i + '"]')
    const click = (s) => p.getByRole('button', { name: s, exact: true }).first().click()
    await check(
      'page===5 && view===0 && !playing && remaining(nextFork())===80 && elevation(start)===1209 && drop===676 && route.length===57 && total>2920 && total<2930',
    )
    await check(
      'chain.every((d,i)=>hyp(along(d),route[i])<0.01 && Math.abs(distance[0])<0.001 && Math.abs(timeAt(d))<=268)',
    )
    await check(
      "stops.slice(1,-1).every(s=>runs.some(r=>!r.name.startsWith('D14')&&r.name.startsWith(s.name.split(' ')[0])&&r.points.some(q=>hyp(s.p,q)<0.1)))",
    )
    await check(
      "forks.length===8&&junctions.length===12&&nextFork().i===28&&listRoads()[0].run.grade===1&&listRoads()[1].role==='汇入'",
    )
    await check(
      'visibleLabels.some(x=>x.text==="D15 逍遥大道")&&visibleLabels.some(x=>x.text==="挑战者之路")',
    )
    if (!safari) await p.screenshot({ path: 'preview.png', fullPage: true })
    await check("rideForks.map(j=>j.i).join(',')==='10,14,20,22,24,28,32,36'")
    await check(
      "!approachingFork(chain[10]-121) && approachingFork(chain[10]-120).exits.map(e=>shortName(e.run)).join(',')==='D13,D14,D9'",
    )
    await check('approachingFork(chain[20]+1).i===22 && approachingFork(chain[22]+1).i===24')
    await check(
      "approachingFork(dist).exits.map(e=>shortName(e.run)).join(',')==='D14,D15' && !approachingFork(chain[41]-60) && !approachingFork(chain[49]-60)",
    )
    await check(
      'downhill.edges.every(e=>e.from.z>e.to.z && heightAt(...e.departure)<e.from.z && e.stops.every(s=>s.gap<=75 && heightAt(...s.at)>=s.station.z))',
    )
    await check(
      'rideForks.every(j=>j.exits.every((e,k)=>e.lifts.length && (!k || e.yaw>=j.exits[k-1].yaw) && e.lifts.every(l=>l.path[0]===e.run)))',
    )
    await check("rideForks[3].exits[0].lifts[0].name==='M'&&rideForks[6].exits[0].lifts[0].name==='H'")
    await check("liftMarks.map(m=>m.text).join(',')==='UU索,E索'")
    await p.click('#liftDetails summary')
    await check(
      "$('liftDetails').open && $('liftPaths').querySelectorAll('strong').length===2 && !$('liftPaths').textContent.includes('挑战者之路')",
    )
    await p.click('#liftDetails summary')
    const originalFrame = await p.evaluate(() => C.toDataURL())
    await p.click('#tryFour')
    await check("$('forkExample').open")
    await p.evaluate(() => {
      for (const distance of [120, 65, 25, 0]) {
        const ex = exampleFork(distance)
        const marks = placeLiftMarks(ex, ex.roads, [glyphBox([320, 310], 0, 49, 49)])
        if (marks.map((m) => m.text).join() !== 'D索,E索,H索,J索') throw Error('missing example lift')
      }
    })
    const firstExample = await p.evaluate(() => $('forkCanvas').toDataURL())
    for (const m of [120, 0]) {
      await p.locator('#exampleRange').fill(String(m))
      await check("$('exampleMetres').textContent===metres(" + m + ')')
      assert.notEqual(await p.evaluate(() => $('forkCanvas').toDataURL()), firstExample)
    }
    await p.keyboard.press('Escape')
    await check("!$('forkExample').open")
    assert.equal((await p.evaluate(() => C.toDataURL())) === originalFrame, true)

    await check("gradeStyle==='core' && shadowMode==='side' && visibleLabels.every(l=>l.font<=22)")
    await check(
      "nameMode==='halo'&&visibleLabels.every(l=>l.font<=15)&&visibleLabels.some(l=>l.ribbon&&l.text==='D15 逍遥大道')",
    )
    await check('junctions.every(j=>sharedPisteNodes.some(p=>hyp(p,j.pt)<0.01))')
    await p.evaluate(() => {
      const value = (x, y) => c.getImageData(x, y, 1, 1).data[3]
      const [beginner, middle, expert] = [38, 101, 164].map((x) => value(x, 449))
      if (beginner < 250 || Math.abs(middle - 112) > 5 || expert > 4 || value(164, 445) < 220)
        throw Error('grade key')
      // Each joined centre must match the fill of its approaches.
      const routes = (shared, grade = 1) => {
        const centre = () => (shared ? Object.assign([300, 200], { joinId: 0 }) : [300, 200])
        return [
          { run: { grade }, lines: [[[260, 200], centre(), [340, 200]]] },
          { run: { grade }, lines: [[[300, 160], centre(), [300, 240]]] },
        ]
      }
      for (const grade of [1, 2, 3]) {
        c.clearRect(0, 0, 640, 480)
        drawCoreNetwork(routes(true, grade))
        const fill = value(320, 200)
        for (let x = 294; x <= 306; x++)
          if (Math.abs(value(x, 200) - fill) > 4) throw Error('uneven fork fill ' + grade)
      }
      c.clearRect(0, 0, 640, 480)
      drawCoreNetwork(routes(false))
      if (value(300, 200) < 230 || value(305, 200) > 8) throw Error('false join')
      draw()
    })
    await p.evaluate(() => {
      const seen = []
      const original = c.fillText
      c.fillText = function (text, x, y, ...args) {
        if (text === fullName(mainRun) && y >= 418) seen.push([x, y])
        return original.call(this, text, x, y, ...args)
      }
      try {
        draw()
        if (seen.length !== 1 || seen[0][1] < 420 || Math.abs(seen[0][0] - 320) > 16)
          throw Error('current piste footer')
        c.clearRect(0, 0, 640, 480)
        const roads = [
          {
            run: mainRun,
            lines: [
              [
                [60, 100],
                [360, 100],
              ],
              [
                [470, 100],
                [590, 100],
              ],
            ],
          },
          {
            run: nextFork().children[0].run,
            lines: [
              [
                [60, 200],
                [360, 200],
              ],
            ],
          },
        ]
        const opacity = (x, y) => c.getImageData(x, y, 1, 1).data[3]
        lightCurrentSnow(roads, mainRun)
        const near = opacity(210, 106)
        for (const x of [65, 120, 245, 355, 480, 580]) {
          if (near < 180 || Math.abs(opacity(x, 106) - near) > 5)
            throw Error('missing light along current run')
        }
        if (opacity(210, 110) >= near || opacity(210, 110) < 45 || opacity(210, 120) > 5)
          throw Error('glow not focused around piste')
        if (opacity(410, 100) || opacity(210, 200)) throw Error('light outside current run')
        drawCoreNetwork(roads)
        if (Math.abs(opacity(210, 106) - near) > 3 || Math.abs(opacity(210, 100) - 112) > 5)
          throw Error('local terrain or grade fill changed')
        c.clearRect(0, 0, 640, 480)
        alpha(0.34, () => c.fillRect(0, 0, 640, 480))
        drawCoreNetwork(roads)
        for (const y of [94, 106, 194, 206])
          if (Math.abs(opacity(180, y) - 87) > 2) throw Error('dark casing outside piste')
      } finally {
        c.fillText = original
        draw()
      }
    })
    const teamSwitch = (v) => p.click('[data-teamview="' + v + '"]')
    const position = () => p.evaluate(() => [elapsed, dist, alt, zoom, freeTilt, gradeStyle])
    const saved = await position()
    const nameStyles = new Set()
    for (const key of ['solid', 'beside', 'outline', 'halo']) {
      await p.click('[data-names="' + key + '"]')
      assert.deepEqual(await position(), saved)
      await check("visibleLabels.some(l=>l.ribbon)===(nameMode!=='beside')")
      await check('visibleLabels.every(l=>l.run!==mainRun)')
      nameStyles.add(await p.evaluate(() => C.toDataURL()))
    }
    assert.equal(nameStyles.size, 4)
    await openPage(6)
    await p.evaluate(() => {
      const reference = JSON.stringify(teamMarks)
      for (const [id] of groundChoices) {
        chooseGround(id)
        if (JSON.stringify(teamMarks) !== reference) throw Error('terrain changed team position')
      }
      chooseGround('shade')
    })
    await check('rideView()&&teamMarks.length===3&&teamMarks.filter(m=>m.edge).length===2')
    await teamSwitch('pan')
    await check(
      "teamView==='pan'&&teamMarks.length===3&&teamMarks.every(m=>!m.edge&&m.name!=='我'&&!m.code)&&!/[DH]\\d/.test($('teamSummary').textContent)",
    )
    assert.deepEqual(await position(), saved)
    await p.keyboard.press('t')
    await check('rideView()')
    await teamSwitch('list')
    await check("teamView==='list'")
    await teamSwitch('ride')
    assert.deepEqual(await position(), saved)
    await p.evaluate(() => {
      const time = elapsed
      for (const v of ['ride', 'pan']) {
        setTeamView(v)
        for (let t = 0; t <= 268; t += 2) {
          elapsed = t
          sample()
          draw()
          if (teamMarks.length !== 3) throw Error('dropped marker at ' + t)
          const zones = v === 'ride' ? liftMarks.flatMap((m) => [m.arrow, m.label]) : []
          for (const m of teamMarks) {
            if (zones.some((b) => b.contains([m.x, m.y])))
              throw Error('team name obscured by junction at ' + t)
            if (!(m.x > 0 && m.x < 640 && m.y > 65 && m.y < 410)) throw Error('tag outside map')
            if (m.edge) {
              const [p] = members().find((a) => a[1] === m.name)
              const bearing = Math.atan2(p[0] - me[0], p[1] - me[1]) - direction(dist)
              if (Math.cos(bearing - m.heading - Math.PI / 2) < 0.9999) throw Error('wrong team direction')
            }
          }
        }
      }
      elapsed = time
      setTeamView('ride')
    })
    await teamSwitch('off')
    await check('page===5&&!team')
    await p.evaluate(() => {
      lastLabelFrame = null
      draw()
    })
    const scene = () =>
      p.evaluate(() => [
        dist,
        elapsed,
        alt,
        trackHeading(dist).degrees,
        visibleLabels.map((l) => [l.text, l.anchor.i]),
      ])
    const before = await scene()
    await check("groundStyle==='shade' && shadowMode==='side' && hillContrast===1.45")
    await check('hillPixels.data.every((v,i)=>i%4!==3||v>0)')
    const shadowRenders = new Set()
    for (const id of ['classic', 'side', 'steps', 'relief']) {
      await p.click('[data-shadow="' + id + '"]')
      assert.equal(await p.locator('#contrast').isDisabled(), id === 'classic')
      assert.deepEqual(await scene(), before)
      shadowRenders.add(await p.evaluate(() => C.toDataURL()))
    }
    assert.equal(shadowRenders.size, 4)
    await p.locator('#contrast').press('End')
    await check('hillContrast===2')
    await p.click('#lightDir')
    await check('lightIndex===1')
    await p.click('[data-shadow=classic]')
    await p.click('[data-shadow=relief]')
    await check('hillContrast===2&&lightIndex===1')
    await p.evaluate(() => {
      hillContrast = 1.45
      lightIndex = 0
      update()
    })
    const groundRenders = new Set()
    for (const name of [
      'contour',
      'shade',
      'slices',
      'points',
      'aspect',
      'bands',
      'corridor',
      'landform',
      'none',
      'mesh',
    ]) {
      await p.click('[data-ground="' + name + '"]')
      assert.deepEqual(await scene(), before)
      assert.equal(
        await p.evaluate(() => document.querySelector('#grounds [aria-pressed=true]').dataset.ground),
        name,
      )
      groundRenders.add(await p.evaluate(() => C.toDataURL()))
    }
    assert.equal(groundRenders.size, 10)
    await p.keyboard.press('g')
    await check("groundStyle==='contour'&&showMesh")
    await p.evaluate(() => {
      const original = elapsed
      for (const [id] of groundChoices) {
        chooseGround(id)
        for (let t = 0; t <= 268; t += 13) {
          elapsed = t
          sample()
          draw()
        }
      }
      elapsed = original
      sample()
      lastLabelFrame = null
      chooseGround('shade')
    })
    const renders = new Set()
    await check("!document.querySelector('[data-grade=dash]')")
    for (const key of ['edge', 'wave', 'summit', 'stamp']) {
      await p.click('[data-grade="' + key + '"]')
      await check("visibleLabels.some(l=>l.ribbon&&l.run.name.startsWith('D15'))")
      assert.deepEqual((await scene()).slice(0, 4), before.slice(0, 4))
    }
    await p.click('[data-names=beside]')
    await p.click('[data-grade=rails]')
    const lineScene = await scene()
    await p.click('[data-grade=han]')
    const badgeScene = await scene()
    for (const key of [
      'han',
      'bars',
      'fill',
      'rails',
      'core',
      'weight',
      'tone',
      'edge',
      'wave',
      'summit',
      'stamp',
      'ticks',
      'focus',
      'near',
      'sign',
      'ramp',
      'dots',
      'shape',
    ]) {
      await p.click('[data-grade="' + key + '"]')
      await check(
        "gradeStyle==='" +
          key +
          "' && document.querySelectorAll('[data-grade][aria-pressed=true]').length===1",
      )
      if (['near', 'sign'].includes(key)) {
        assert.deepEqual((await scene()).slice(0, 4), before.slice(0, 4))
        await check(
          "visibleLabels.some(l=>l.run.name.startsWith('D15')&&l.anchor.s<160&&(l.details||l.sign))",
        )
      } else if (['stamp', 'summit'].includes(key))
        assert.deepEqual((await scene()).slice(0, 4), before.slice(0, 4))
      else
        assert.deepEqual(
          await scene(),
          ['rails', 'core', 'weight', 'tone', 'edge', 'wave'].includes(key) ? lineScene : badgeScene,
        )
      renders.add(await p.evaluate(() => C.toDataURL()))
      if (key === 'focus') {
        await p.click('[data-focus="2"]')
        await check('focusLevel===2')
        assert.deepEqual(await scene(), badgeScene)
        renders.add(await p.evaluate(() => C.toDataURL()))
        await p.click('[data-focus="3"]')
      }
    }
    assert.equal(renders.size, 19)
    await p.evaluate(() => {
      for (const style of Object.keys(lineGrades)) {
        gradeStyle = style
        if (section(0) || section(4) !== section(3)) throw Error('grade mapping')
      }
      const t = elapsed
      for (const style of [
        'near',
        'sign',
        'rails',
        'core',
        'weight',
        'tone',
        'edge',
        'wave',
        'summit',
        'stamp',
        'ticks',
        'focus',
        'ramp',
        'dots',
      ]) {
        gradeStyle = style
        for (const j of forks) {
          elapsed = timeAt(j.d - 80)
          lastLabelFrame = null
          sample()
          draw()
          const l = visibleLabels.find((l) => l.run === j.children[0].run)
          if (!l || (style === 'near' && !l.details) || (style === 'sign' && !l.sign))
            throw Error(style + ' missed ' + eventName(j))
        }
      }
      gradeStyle = 'near'
      for (const offset of [-145, -80, 35]) {
        elapsed = timeAt(chain[28] + offset)
        sample()
        draw()
        if (visibleLabels.some((l) => l.run.name.startsWith('D15') && l.details) !== (offset === -80))
          throw Error('near mode timing')
      }
      elapsed = t
      nameMode = 'halo'
      gradeStyle = 'core'
      lastLabelFrame = null
      update()
    })
    for (const [id, flag] of [
      ['freeCamera', '!freeTilt'],
      ['freeGrid', '!showMesh'],
      ['freeLabel', 'denseLabels'],
    ]) {
      await p.click('#' + id)
      await check(flag + '&&visibleLabels.length>=2')
      await p.click('#' + id)
    }
    for (const z of [1.4, 0.7, 1]) {
      await p.click('#freeScale')
      await check('zoom===' + z)
    }
    for (let i = 0; i < 8; i++) {
      await p.locator('#freeStops button').nth(i).click()
      await check(
        `page===5&&view===0&&!playing&&approachingFork(dist)===rideForks[${i}]&&!$('liftDetails').hidden&&$('liftPaths').querySelectorAll('strong').length===rideForks[${i}].exits.length`,
      )
    }
    await openPage(20)
    await click('同时看')
    await check('mode===3&&page===20&&localView.toDataURL()!==hillView.toDataURL()')
    await click('看周边')
    await check('page===21&&mode===1')
    await click('看分岔')
    await click('提前 120 m 切换')
    await check('autoFork')
    await click('自动切换已开')
    for (let i = 0; i < 8; i++) {
      await p.locator('#forkStops button').nth(i).click()
      await check('page===20&&nextFork()===forks[' + i + ']')
    }
    await click('D15')
    await p.click('#mode button:first-child')

    await p.click('#play')
    await p.waitForTimeout(440)
    await p.click('#play')
    await check('elapsed>0 && !playing')
    await openPage(5)
    await p.locator('#freeStops button').nth(5).click()
    await check('Math.abs(dist-chain[28]+65)<.1')
    await p.evaluate(() => {
      elapsed = 124
      update()
    })
    await p.click('#mode button:nth-child(2)')
    await check('mode===1')
    for (let i = 0; i < 6; i++) {
      await p.locator('#actions > button').nth(i).click()
      await check('view===' + i + '&&c.getImageData(0,0,640,480).data.some(v=>v>0)')
    }
    await p.click('#mode button:nth-child(4)')
    await check(
      'mode===3&&view===2&&[localView,hillView].every(el=>el.getContext("2d").getImageData(0,0,640,480).data.some(v=>v>0))',
    )
    await click('单道剖面')
    await check('mode===3&&view===5')
    await p.click('#mode button:nth-child(3)')
    await p.click('#settings')
    for (let side of ['LT', 'LB', 'RT', 'RB']) {
      await p.locator('#pos button').nth(['LT', 'LB', 'RT', 'RB'].indexOf(side)).click()
      await check(
        "C.parentNode.id==='" +
          side[0] +
          "' && pos==='" +
          side +
          "' && document.querySelectorAll('.eye canvas').length===1",
      )
    }
    await p.click('#mode button:first-child')
    await p.click('#env button:last-child')
    await p.click('#off')
    await check('off && c.getImageData(0,0,640,480).data.every(v=>v===0)')
    await p.click('#wake')
    await p.click('#settings')
    await openPage(2)
    await check('voiceUntil>now')
    await p.keyboard.down('Space')
    await check('press')
    await p.keyboard.up('Space')
    await check('!press')
    await openPage(11)
    await click('开始录像')
    await openPage(0)
    await check('recording')
    await openPage(13)
    await click('锁定片段')
    await check('events.length===1 && events[0].to>0')
    await openPage(12)
    await click('断开相机')
    await check('!recording && !camera')
    await click('连接相机')
    await openPage(14)
    await click('保存当前位置')
    await check('pins.length===1 && review===0')
    await openPage(7)
    await click('模拟到达')
    await check('arrived')
    await openPage(16)
    await openPage(5)
    await check('!online&&!team')
    await click('恢复队伍连接')
    await check('online&&!team')
    await click('显示队友')
    await check('team')
    await click('隐藏队友')
    await openPage(17)
    await openPage(0)
    await check('!gps')
    await click('恢复定位')
    await check('gps')
    await openPage(18)
    await click('确认模拟求助')
    await check('helped')
    await openPage(8)
    await click('到达上站')
    await check('liftSec===120')
    await click('从山顶出发')
    await check('playing&&page===5&&view===0')
    await p.evaluate(() => {
      playing = false
      elapsed = 126
      update()
    })
    await p.evaluate(() => {
      for (let i = 0; i < 20; i++) {
        go(i)
        if (i === 16) online = true
        if (i === 17) gps = true
      }
    })
    await p.evaluate(() => {
      mapMode(0)
      for (let t = 0; t <= 268; t += 2) {
        elapsed = t
        sample()
        draw()
        const fork = approachingFork(dist)
        if (liftMarks.length !== (fork?.exits.length ?? 0)) throw Error('wrong lift count at ' + t)
        for (const m of liftMarks) {
          const edge = m.exit.edge
          if (
            !fork.exits.includes(m.exit) ||
            m.anchor.s < edge.startS ||
            m.anchor.s > edge.startS + edge.length
          )
            throw Error('lift outside downhill segment')
          if (!m.exit.lifts.some((l) => l.name + '索' === m.text)) throw Error('invalid lift caption')
          const [x, y] = m.anchor.q
          const tangentError = (m.arrow.x - x) * m.arrow.cos + (m.arrow.y - y) * m.arrow.sin
          if (Math.abs(tangentError) > 0.01 || hyp([m.arrow.x, m.arrow.y], m.anchor.q) > 21)
            throw Error('lift arrow detached')
        }
        const heading = trackHeading(dist)
        if (!(heading.degrees >= 0 && heading.degrees < 360 && alt === elevation(me)))
          throw Error('invalid bearing or altitude')
        for (let [i, l] of visibleLabels.entries()) {
          if (l.run === mainRun) throw Error('duplicate current piste name at ' + t)
          if (liftMarks.some((m) => l.box.overlaps(m.arrow, 0) || l.box.overlaps(m.label, 0)))
            throw Error('piste name obscured by junction at ' + t)
          if (visibleLabels.slice(i + 1).some((other) => l.box.overlaps(other.box)))
            throw Error('label overlap ' + t)
          if (!linework.find((r) => r.run === l.run).pts[l.anchor.i]) throw Error('label anchor')
        }
        if (!Number.isFinite(speed + alt + dist + progress) || progress > 1 || progress < 0)
          throw Error('bad playback')
      }
    })
    await p.evaluate(() => {
      elapsed = 267.9
      playing = true
    })
    await p.waitForTimeout(600)
    await check('!playing && elapsed===268 && Math.abs(dist-total)<.01 && alt===533 && speed===0')
    await p.evaluate(() => {
      elapsed = 124
      env = 2
      pos = 'RT'
      update()
    })
    for (let [width, height] of [
      [320, 640],
      [375, 812],
      [390, 844],
      [844, 390],
      [960, 720],
      [1080, 800],
      [1440, 860],
    ]) {
      await p.setViewportSize({ width, height })
      await p.evaluate(() => {
        mode = 0
        mapMode(0)
      })
      await check('document.documentElement.scrollWidth<=innerWidth')
      if (width === 390 && !safari) await p.screenshot({ path: 'mobile.png', fullPage: true })
      await p.evaluate(() => go(5))
      for (let m of [0, 1, 2, 3]) {
        await p.evaluate((m) => {
          mode = m
          view = m === 3 ? 2 : 0
          update()
        }, m)
        const size = await p.evaluate(() => {
          let a = (mode === 3 ? $('hillView') : C).getBoundingClientRect(),
            r = (mode === 3 ? stage : C.parentNode).getBoundingClientRect()
          return [
            document.documentElement.scrollWidth,
            a.left >= r.left - 1 && a.top >= r.top - 1 && a.right <= r.right + 1 && a.bottom <= r.bottom + 1,
          ]
        })
        assert(size[0] <= width && size[1], 'layout ' + [width, m, ...size])
      }
    }
    await p.reload()
    await require('./route-check.cjs')(p)
    assert.deepEqual(errors, [])
    console.log(
      '22 courses, rerouting, playback, 57 points, junctions, state transitions, 6 maps, 22 pages, 7 viewport sizes, offline checks OK',
    )
  } finally {
    await b.close()
  }
})()
