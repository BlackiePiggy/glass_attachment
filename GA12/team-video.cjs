const { chromium } = require('playwright'),
  { spawn } = require('child_process'),
  { once } = require('events')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage()
    await p.goto('file://' + process.cwd() + '/Team.html')
    await p.evaluate(() => {
      const frame = document.createElement('canvas')
      frame.width = 1352
      frame.height = 630
      const g = frame.getContext('2d')
      const label = (x, y, str, size, color = '#e8efee', align = 'left') => {
        g.fillStyle = color
        g.textAlign = align
        g.font = '600 ' + size + 'px "PingFang SC",sans-serif'
        g.fillText(str, x, y)
      }
      window.capture = (t, preview = false) => {
        if (t !== null) elapsed = t
        g.fillStyle = '#111518'
        g.fillRect(0, 0, 1352, 630)
        for (const [i, v] of ['ride', 'pan'].entries()) {
          const x = 24 + i * 664
          teamView = v
          sample()
          draw()
          label(x + 5, 46, i ? '雪场全景' : '滑行视图', 27, '#bfff80')
          label(x + 635, 45, i ? '北大湖  /  全队 4 人' : mmss(elapsed), 20, '#aeb9c0', 'right')
          g.fillStyle = '#000'
          g.fillRect(x, 72, 640, 480)
          g.drawImage(C, x, 72)
        }
        label(28, 596, 'MYVU   /   队友位置模拟', 20, '#cdd6d8')
        label(
          1324,
          596,
          '© OpenStreetMap 贡献者  ·  OpenSkiMap  ·  山脊浪尖  ·  Copernicus DEM   /   仅供演示',
          17,
          '#a8b2b7',
          'right',
        )
        return frame.toDataURL(preview ? 'image/png' : 'image/jpeg', 0.98).split(',')[1]
      }
    })
    require('node:fs').writeFileSync(
      'team.png',
      Buffer.from(await p.evaluate(() => capture(null, true)), 'base64'),
    )
    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-crf',
        '17',
        '-preset',
        'fast',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        'team.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const ended = once(ff, 'exit')
    for (let i = 0; i < 528; i++) {
      let s = await p.evaluate((t) => capture(t), 113 + (i / 24) * 1.5)
      if (!ff.stdin.write(Buffer.from(s, 'base64'))) await once(ff.stdin, 'drain')
    }
    ff.stdin.end()
    console.log('encoder', await ended)
  } finally {
    await b.close()
  }
})()
