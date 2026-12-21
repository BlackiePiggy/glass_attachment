const { chromium } = require('playwright')
const fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage()
    p.on('pageerror', (e) => console.error(e))
    await p.goto('file://' + process.cwd() + '/Terrain.html')
    const images = await p.evaluate(() => {
      const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
      const sheet = make(1968, 480)
      const g = sheet.getContext('2d')
      g.fillStyle = '#111518'
      g.fillRect(0, 0, 1968, 480)
      function frame(i, src) {
        g.fillStyle = '#000'
        g.fillRect(i * 664, 0, 640, 480)
        g.drawImage(src, i * 664, 0)
      }
      frame(0, C)
      document.querySelector('#freeStops button[data-node="10"]').click()
      frame(1, C)
      $('tryFour').click()
      frame(2, $('forkCanvas'))
      const small = make(640, 480)
      small.getContext('2d').drawImage(sheet, -1328, 0)
      const detail = make(1064, 204)
      const ctx = detail.getContext('2d')
      ctx.fillStyle = '#111518'
      ctx.fillRect(0, 0, 1064, 204)
      for (let i = 0; i < 3; i++) ctx.drawImage(sheet, i * 664 + 159, 111, 344, 204, i * 360, 0, 344, 204)
      return {
        'fork-lifts': sheet.toDataURL(),
        'fork-four': small.toDataURL(),
        'fork-details': detail.toDataURL(),
      }
    })
    for (const [file, url] of Object.entries(images))
      fs.writeFileSync(file + '.png', Buffer.from(url.split(',')[1], 'base64'))
  } finally {
    await b.close()
  }
})()
