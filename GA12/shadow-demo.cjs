const { chromium } = require('playwright'),
  fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1500, height: 1024 } })
    p.on('pageerror', (e) => console.log(e.message))
    await p.goto('file://' + process.cwd() + '/Terrain.html')
    const data = await p.evaluate(() => {
      const canvas = document.createElement('canvas')
      canvas.width = 1352
      canvas.height = 1144
      const g = canvas.getContext('2d')
      g.fillStyle = '#111518'
      g.fillRect(0, 0, 1352, 1144)
      const captions = [
        '原有光照与明暗范围',
        '向光面更亮，背光面更暗',
        '加强山脊和沟谷的局部明暗',
        '五档明暗，突出坡面转折',
      ]
      const stats = []
      shadowModes.forEach(([id, name], i) => {
        document.querySelector('[data-shadow="' + id + '"]').click()
        const x = 24 + (i % 2) * 664,
          y = 24 + Math.floor(i / 2) * 560
        g.font = '650 26px "PingFang SC",sans-serif'
        g.fillStyle = '#bfff80'
        g.fillText(name, x + 6, y + 31)
        g.font = '500 21px "PingFang SC",sans-serif'
        g.fillStyle = '#b9c0c6'
        g.fillText(captions[i], x + 100, y + 30)
        g.fillStyle = '#000'
        g.fillRect(x, y + 54, 640, 480)
        g.drawImage(C, x, y + 54)
        const values = []
        for (let v = 60; v < 180; v++)
          for (let u = 40; u < 280; u++) values.push(hillPixels.data[4 * (v * 320 + u) + 3])
        values.sort((a, b) => a - b)
        stats.push([id, ...[0.1, 0.5, 0.9].map((t) => values[Math.floor(t * values.length)])])
      })
      return { img: canvas.toDataURL(), stats }
    })
    console.log(data.stats)
    fs.writeFileSync('shadow-options.png', Buffer.from(data.img.split(',')[1], 'base64'))
  } finally {
    await b.close()
  }
})()
