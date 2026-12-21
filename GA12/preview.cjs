const { chromium } = require('playwright')
const fs = require('fs')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1760, height: 1120 } })
    p.on('pageerror', (e) => console.log(e.message))
    await p.goto('file://' + process.cwd() + '/MYVU.html')
    await p.locator('#stage').screenshot({ path: 'pov.png' })
    await p.click('#mode button:nth-child(2)')
    const image = await p.evaluate(() => {
      const out = document.createElement('canvas')
      out.width = 640
      out.height = 480
      const ctx = out.getContext('2d')
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, 640, 480)
      ctx.drawImage(C, 0, 0)
      return out.toDataURL()
    })
    fs.writeFileSync('free-map.png', Buffer.from(image.split(',')[1], 'base64'))
    await p.click('[data-page="20"]')
    await p.click('#forkTabs button:last-child')
    await p.locator('#stage').screenshot({ path: 'junction.png' })
    const sheet = await p.evaluate(() => {
      let can = document.createElement('canvas')
      can.width = 1280
      can.height = 1440
      let ctx = can.getContext('2d')
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, 1280, 1440)
      mode = 1
      for (let i = 0; i < 6; i++) {
        let node = junctions.find((j) => j.i === [10, 14, 20, 22, 24, 32][i])
        page = 5
        view = 0
        elapsed = timeAt(node.d - 65)
        lastLabelFrame = null
        update()
        ctx.drawImage(C, (i % 2) * 640, (i >> 1) * 480)
      }
      return {
        img: can.toDataURL(),
        rows: junctions.map((j) => [
          j.i,
          j.exits.map((e) => e.side + e.run.name),
          j.contacts.map((e) => e.role + e.run.name),
        ]),
      }
    })
    fs.writeFileSync('examples.png', Buffer.from(sheet.img.split(',')[1], 'base64'))
    console.log(sheet.rows)
  } finally {
    await b.close()
  }
})()
