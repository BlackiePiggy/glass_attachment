const { chromium } = require('playwright')
const fs = require('node:fs')
process.chdir(__dirname)
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 980 } })
    page.on('pageerror', (e) => console.log(e))
    await page.goto('file://' + process.cwd() + '/Terrain.html')
    for (const more of [0, 1, 2, 3, 4]) {
      const sheet = await page.evaluate((more) => {
        const out = document.createElement('canvas')
        out.width = 1352
        out.height = 1144
        const g = out.getContext('2d')
        g.fillStyle = '#111518'
        g.fillRect(0, 0, out.width, out.height)
        const descriptions =
          more === 4
            ? ['素线 / 柔光边 / 亮边', '平滑 / 圆波 / 尖波', '一峰 / 双峰 / 三峰', '把初、中、高嵌进雪道']
            : more === 3
              ? ['单线 / 双线 / 三线', '亮绿 / 灰绿芯 / 黑芯', '细 / 中 / 粗', '暗 / 中 / 亮']
              : more === 2
                ? [
                    '接近岔口，自动展开相接雪道的等级',
                    '道名和难度写在同一块牌上',
                    '图形高度表示等级，不代表实际坡度',
                    '一点 / 两点 / 三点',
                  ]
                : more
                  ? ['单线 / 双线 / 三线', '一杠 / 两杠 / 三杠', '给高级道加框', '给中级和高级道加框']
                  : ['圆形 / 方形 / 菱形', '初 / 中 / 高', '一格 / 两格 / 三格', '空心 / 半满 / 实心']
        const refs = [
          ['shape', 'han', 'bars', 'fill'],
          ['rails', 'ticks', 'focus', 'focus'],
          ['near', 'sign', 'ramp', 'dots'],
          ['rails', 'core', 'weight', 'tone'],
          ['edge', 'wave', 'summit', 'stamp'],
        ][more].map((id) => document.querySelector('[data-grade="' + id + '"]'))
        refs.forEach((b, i) => {
          b.click()
          if (more === 1 && i === 3) document.querySelector('[data-focus="2"]').click()
          const x = 24 + (i % 2) * 664,
            y = 24 + Math.floor(i / 2) * 560
          g.font = '650 26px "PingFang SC",sans-serif'
          g.fillStyle = '#bfff80'
          g.fillText(b.textContent, x + 6, y + 31)
          g.font = '500 21px "PingFang SC",sans-serif'
          g.fillStyle = '#b9c0c6'
          g.fillText(descriptions[i], x + 91, y + 30)
          g.fillStyle = '#000'
          g.fillRect(x, y + 54, 640, 480)
          g.drawImage(C, x, y + 54)
        })
        return out.toDataURL()
      }, more)
      fs.writeFileSync(
        more === 4
          ? 'piste-more.png'
          : more === 3
            ? 'piste-styles.png'
            : more === 2
              ? 'grades-more.png'
              : more
                ? 'grades-lines.png'
                : 'grades.png',
        Buffer.from(sheet.split(',')[1], 'base64'),
      )
    }
  } finally {
    await browser.close()
  }
})()
