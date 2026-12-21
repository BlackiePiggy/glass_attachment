const { chromium } = require('playwright'),
  fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 980 } })
    p.on('pageerror', (e) => console.log(e.message))
    await p.goto('file://' + process.cwd() + '/Terrain.html')
    for (const extra of [false, true]) {
      const data = await p.evaluate((extra) => {
        const canvas = document.createElement('canvas')
        canvas.width = 1352
        canvas.height = extra ? 1144 : 1704
        const g = canvas.getContext('2d')
        g.fillStyle = '#111518'
        g.fillRect(0, 0, canvas.width, canvas.height)
        const descriptions = extra
          ? [
              '短纹细端指向下坡',
              '每 20 米一层，越亮越高',
              '等高线只在雪道附近显示',
              '实线表示局部凸起，虚线表示凹陷',
            ]
          : [
              '原有纵横网格',
              '10 米间隔，每 50 米加亮',
              '坡面明暗搭配 50 米等高线',
              '顺滑行方向排列横向切片',
              '地形采样点，亮度随坡向变化',
              '隐藏底纹，保留所有雪道',
            ]
        const options = extra
          ? groundChoices.slice(5, 9)
          : [...groundChoices.slice(0, 5), groundChoices.at(-1)]
        options.forEach(([id, name], i) => {
          chooseGround(id)
          const x = 24 + (i % 2) * 664,
            y = 24 + Math.floor(i / 2) * 560
          g.font = '650 26px "PingFang SC",sans-serif'
          g.fillStyle = '#bfff80'
          g.fillText(name, x + 6, y + 31)
          g.font = '500 21px "PingFang SC",sans-serif'
          g.fillStyle = '#b9c0c6'
          g.fillText(descriptions[i], x + 110, y + 30)
          g.fillStyle = '#000'
          g.fillRect(x, y + 54, 640, 480)
          g.drawImage(C, x, y + 54)
        })
        return canvas.toDataURL()
      }, extra)
      fs.writeFileSync(
        extra ? 'terrain-more.png' : 'terrain-options.png',
        Buffer.from(data.split(',')[1], 'base64'),
      )
    }
  } finally {
    await b.close()
  }
})()
