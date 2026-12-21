const { chromium } = require('playwright')
const fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage()
    p.on('pageerror', (e) => console.error(e))
    await p.goto('file://' + process.cwd() + '/Terrain.html')
    const image = await p.evaluate(() => {
      const sheet = document.createElement('canvas')
      sheet.width = 1304
      sheet.height = 480
      const g = sheet.getContext('2d')
      g.fillStyle = '#111518'
      g.fillRect(0, 0, sheet.width, sheet.height)
      for (const [i, id] of ['halo', 'outline'].entries()) {
        document.querySelector('[data-names="' + id + '"]').click()
        g.fillStyle = '#000'
        g.fillRect(i * 664, 0, 640, 480)
        g.drawImage(C, i * 664, 0)
      }
      const frame = document.createElement('canvas')
      frame.width = 640
      frame.height = 480
      frame.getContext('2d').drawImage(sheet, 0, 0)
      return [sheet.toDataURL(), frame.toDataURL()]
    })
    fs.writeFileSync('halo-compare.png', Buffer.from(image[0].split(',')[1], 'base64'))
    fs.writeFileSync('halo-names.png', Buffer.from(image[1].split(',')[1], 'base64'))
  } finally {
    await b.close()
  }
})()
