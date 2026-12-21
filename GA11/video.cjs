const { chromium } = require('playwright'),
  { spawn } = require('child_process'),
  { once } = require('events')
process.chdir(__dirname)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage()
    await p.goto('file://' + process.cwd() + '/MYVU.html')
    await p.evaluate(() => {
      const frame = document.createElement('canvas')
      frame.width = 1440
      frame.height = 810
      const g = frame.getContext('2d')
      const label = (s, x, y, h, color = '#ebf0f2', weight = 500, a = 'left') => {
        g.font = weight + ' ' + h + 'px Arial,"PingFang SC",sans-serif'
        g.fillStyle = color
        g.textAlign = a
        g.fillText(s, x, y)
      }
      const lime = '#bdff78',
        muted = '#aeb8c1'
      window.capture = (t) => {
        elapsed = Math.min(duration, Math.max(0, t))
        sample()
        g.fillStyle = '#0e1114'
        g.fillRect(0, 0, 1440, 810)
        label('MYVU', 53, 64, 35, lime, 900)
        label('北大湖   /   D14 青云大道', 201, 63, 30, '#fff', 650)
        label('8×    模拟回放      ' + mmss(elapsed) + '  /  04:28', 1386, 62, 23, muted, 500, 'right')
        for (let i = 0; i < 2; i++) {
          let x = 54 + i * 692
          g.fillStyle = '#010604'
          g.fillRect(x, 102, 640, 480)
          palette = i
          view = 0
          draw()
          g.drawImage(C, x, 102)
        }
        label('单绿   /   MYVU 普通版', 54, 623, 23, lime, 600)
        label('全彩   /   RGB 光机模拟', 746, 623, 23, '#ffdb42', 600)
        label('已滑  ' + (dist / 1000).toFixed(2) + ' km', 694, 623, 21, muted, 500, 'right')
        label('全程  ' + (total / 1000).toFixed(2) + ' km', 1386, 623, 21, muted, 500, 'right')
        const pt = (u) => [54 + 1332 * u, 734 - ((heightAt(...at(u)) - elevation(end)) * 80) / drop]
        g.beginPath()
        samples(240, (u) => pt(u)).forEach(([x, y]) => g.lineTo(x, y))
        g.lineWidth = 3
        g.strokeStyle = '#85939d'
        g.stroke()
        g.lineTo(1386, 741)
        g.lineTo(54, 741)
        g.closePath()
        g.fillStyle = '#252b30'
        g.fill()
        g.save()
        g.clip()
        g.fillStyle = '#658b4b'
        g.fillRect(54, 640, 1332 * progress, 105)
        g.restore()
        let [x, y] = pt(progress)
        g.fillStyle = lime
        g.fillRect(x - 1, 650, 2, 91)
        g.beginPath()
        g.arc(x, y, 7, 0, 7)
        g.fill()
        label(
          '地形  Copernicus DEM GLO-30     /     雪道  © OpenStreetMap 贡献者 · OpenSkiMap · 山脊浪尖',
          54,
          783,
          17,
          muted,
        )
        label('模拟数据 · 不可用于导航', 1386, 783, 17, muted, 500, 'right')
        return frame.toDataURL('image/jpeg', 0.94).split(',')[1]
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
        'D14-color.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const ended = once(ff, 'exit')
    for (let i = 0; i < 864; i++) {
      let s = await p.evaluate((t) => capture(t), (i / 24 - 1) * 8)
      if (!ff.stdin.write(Buffer.from(s, 'base64'))) await once(ff.stdin, 'drain')
    }
    ff.stdin.end()
    console.log('encoder', await ended)
  } finally {
    await b.close()
  }
})()
