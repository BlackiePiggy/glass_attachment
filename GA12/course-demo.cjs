const { chromium } = require('playwright')
const fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1340, height: 990 } })
    p.on('pageerror', (e) => console.error(e))
    await p.goto('file://' + process.cwd() + '/Terrain.html')
    const sheet = await p.evaluate(() => {
      const canvas = document.createElement('canvas')
      canvas.width = 1300
      canvas.height = 980
      const g = canvas.getContext('2d')
      g.fillStyle = '#12161a'
      g.fillRect(0, 0, 1300, 980)
      for (const [slot, id] of [1, 5, 13, 17].entries()) {
        switchCourse(id)
        const x = (slot % 2) * 660,
          y = Math.floor(slot / 2) * 500
        g.fillStyle = 'black'
        g.fillRect(x, y, 640, 480)
        g.drawImage(C, x, y)
      }
      return canvas.toDataURL()
    })
    fs.writeFileSync('courses.png', Buffer.from(sheet.split(',')[1], 'base64'))
    await p.selectOption('#course', '1')
    await p.locator('#freeStops button[data-node="28"]').click()
    const area = await p.evaluate(() => {
      const top = $('coursePanel').getBoundingClientRect()
      const bottom = $('branchRow').getBoundingClientRect()
      return { x: top.left, y: top.top + scrollY, width: top.width, height: bottom.bottom - top.top + 12 }
    })
    await p.screenshot({ path: 'course-picker.png', clip: area, fullPage: true })
  } finally {
    await b.close()
  }
})()
