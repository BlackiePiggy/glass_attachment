const { chromium } = require('playwright')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 1728, height: 1120 } })
    p.on('pageerror', (e) => console.error(e))
    await p.goto('file://' + process.cwd() + '/MYVU.html')
    await p.locator('#stage').screenshot({ path: 'pov.png' })
    await p.click('#palette button:last-child')
    for (const [i, n] of [
      [2, 'compare'],
      [0, 'day'],
      [1, 'snow'],
    ]) {
      await p.locator('#env button').nth(i).click()
      await p.waitForTimeout(200)
      await p.locator('#stage').screenshot({ path: n + '.png' })
    }
    await p.click('#mode button:nth-child(2)')
    await p.getByRole('button', { name: '山脊切片' }).click()
    await p.locator('#stage').screenshot({ path: 'ridge.png' })
  } finally {
    await b.close()
  }
})()
