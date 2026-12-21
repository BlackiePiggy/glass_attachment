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
    p.setDefaultTimeout(4000)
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
      'page===5 && !playing && elapsed===124 && elevation(start)===1209 && drop===676 && route.length===57 && total>2920 && total<2930',
    )
    await check(
      'chain.every((d,i)=>hyp(along(d),route[i])<0.01 && Math.abs(distance[0])<0.001 && Math.abs(timeAt(d))<=268)',
    )
    await check(
      "stops.slice(1,-1).every(s=>runs.some(r=>!r.name.startsWith('D14')&&r.name.startsWith(s.name.split(' ')[0])&&r.points.some(q=>hyp(s.p,q)<0.1)))",
    )
    await check('palette===1&&env===2')
    await click('并排对比')
    await check(`palette===2&&$('compare').offsetHeight>0&&elapsed===124`)
    await p.evaluate(() => {
      for (let i = 0; i < 20; i++) {
        go(i)
        for (let v = 0; v < (i === 5 ? 6 : 1); v++) {
          view = v
          draw()
          const pixels = (id) => $(id).getContext('2d').getImageData(0, 0, 640, 480).data
          const green = pixels('greenFrame'),
            color = pixels('rgbFrame')
          let white = 0,
            mono = 0
          for (let j = 0; j < green.length; j += 4) {
            if (green[j + 3] > 220) {
              mono++
              if (green[j + 1] < 245 || green[j] > 130 || green[j + 2] > 142) throw Error('monochrome ' + i)
            }
            if (color[j + 3] > 220 && color[j] > 180) white++
          }
          if (!mono || !white) throw Error('empty ' + i)
        }
        if (i === 16) online = true
        if (i === 17) gps = true
      }
      view = 0
      go(5)
    })
    await click('亮雪')
    await p.click('#settings')
    await p.locator('#tint').fill('40')
    await check("stage.style.getPropertyValue('--tint')==='0.6'")
    await p.click('#tuneReset')
    await p.click('#settings')
    await click('暮色')
    await click('全彩')
    await p.click('#again')
    await check('elapsed<5 && playing')
    await p.waitForTimeout(440)
    await p.click('#play')
    await check('elapsed>0 && !playing')
    await click('D15 岔口')
    await check('Math.abs(dist-chain[28])<.1')
    await p.evaluate(() => {
      elapsed = 124
      update()
    })
    if (!safari) await p.screenshot({ path: 'preview.png', fullPage: true })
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
    await check('team')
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
        if (!Number.isFinite(speed + alt + dist + progress) || progress > 1 || progress < 0)
          throw Error('bad playback')
      }
    })
    await p.evaluate(() => {
      elapsed = 267.5
      playing = true
    })
    await p.waitForTimeout(600)
    await check('!playing && elapsed===268 && Math.abs(dist-total)<.01 && alt===533 && speed===0')
    await p.evaluate(() => {
      elapsed = 124
      env = 0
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
        setPalette(2)
      })
      await check(
        `document.documentElement.scrollWidth<=innerWidth&&['greenFrame','rgbFrame'].every(id=>$(id).offsetHeight>100&&$(id).offsetWidth>100)`,
      )
      await p.evaluate(() => setPalette(1))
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
            a.left >= r.left - 1 &&
              a.top >= r.top - 1 &&
              a.right <= r.right + 1 &&
              a.bottom <= r.bottom + 1,
          ]
        })
        assert(size[0] <= width && size[1], 'layout ' + [width, m, ...size])
        if (width === 390 && m === 0 && !safari) await p.screenshot({ path: 'mobile.png', fullPage: true })
      }
    }
    assert.deepEqual(errors, [])
    console.log(
      'Playback, 57 points, junctions, state transitions, 6 maps, 20 pages, 7 viewport sizes, offline checks OK',
    )
  } finally {
    await b.close()
  }
})()
