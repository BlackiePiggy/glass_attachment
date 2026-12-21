const { chromium } = require('playwright'),
  { spawn } = require('child_process'),
  { once } = require('events')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage()
    await p.goto('file://' + process.cwd() + '/MYVU.html')
    const near = process.argv.includes('--near')
    if (near) await p.click('[data-grade=near]')
    await p.evaluate(() => {
      const frame = document.createElement('canvas')
      frame.width = 640
      frame.height = 480
      const g = frame.getContext('2d')
      window.capture = (t) => {
        elapsed = t
        sample()
        draw()
        g.fillStyle = '#000'
        g.fillRect(0, 0, 640, 480)
        g.drawImage(C, 0, 0)
        return frame.toDataURL('image/jpeg', 0.98).split(',')[1]
      }
    })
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
        near ? 'grades-near.mp4' : 'free-ski.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const ended = once(ff, 'exit')
    for (let i = 0; i < 720; i++) {
      let s = await p.evaluate((t) => capture(t), (near ? 115 : 120) + i / 24)
      if (!ff.stdin.write(Buffer.from(s, 'base64'))) await once(ff.stdin, 'drain')
    }
    ff.stdin.end()
    console.log('encoder', await ended)
  } finally {
    await b.close()
  }
})()
