const icons = {
  eye: 'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  frame: 'M3 9V4H8 M16 4H21V9 M21 15V20H16 M8 20H3V15 M7 12H17',
  dual: 'M2 7Q2 5 4 5H20Q22 5 22 7V16Q22 19 19 19H5Q2 19 2 16Z M12 5V19',
  help: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.3',
  left: 'M15 5L8 12L15 19',
  right: 'M9 5L16 12L9 19',
  close: 'M5 5L19 19M5 19L19 5',
  sun: 'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  moon: 'M21 14A9.3 9.3 0 1 1 10 3A8 8 0 0 0 21 14Z',
  snow: 'M12 2V22M9 4L12 7L15 4M9 20L12 17L15 20M3 7L21 17M3 17L21 7M3 10L7 9L6 5M18 19L17 15L21 14M3 14L7 15L6 19M18 5L17 9L21 10',
  power: 'M12 2v10M6 5a9 9 0 1 0 12 0',
  expand: 'M3 9V4H8M16 4H21V9M3 15V20H8M16 20H21V15',
  shrink: 'M8 4V9H3M21 9H16V4M3 15H8V20M16 20V15H21',
  mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10a7 7 0 0 0 14 0M12 18v4M9 22h6',
  reset: 'M3 4v6h6M3.5 10A9 9 0 1 1 4 17',
  pin: 'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 0 1 20 10ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  sliders:
    'M3 7H7M11 7H21M3 17H13M17 17H21M11 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
  mountain: 'M2 19L10 5L18 19ZM13 10L16 6L23 19H18M7 11L10 13L13 11',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  clock: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6V12L16 15',
  camera: 'M2 6H15V18H2ZM15 10L22 6V18L15 14Z',
  play: 'M6 4L20 12L6 20Z',
  pause: 'M6 5H9V19H6ZM15 5H18V19H15Z',
}
const svg = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" fill="' +
  (['play', 'pause'].includes(k) ? 'currentColor' : 'none') +
  '"><path d="' +
  icons[k] +
  '"/></svg>'
document.querySelectorAll('[data-i]').forEach((e) => {
  e.insertAdjacentHTML('afterbegin', svg(e.dataset.i))
  if (e.title) e.setAttribute('aria-label', e.title)
})
const stage = $('stage'),
  select = (e, v) => {
    e.classList.toggle('active', v)
    e.setAttribute('aria-pressed', v)
  }
const positions = ['LT', 'LB', 'RT', 'RB']
const groups = [
  ['雪场地图', 'map', [4, 5, 6, 7]],
  ['滑行数据', 'mountain', [0, 1, 8, 9, 10, 14]],
  ['语音对讲', 'mic', [2, 3]],
  ['影像记录', 'camera', [11, 12, 13]],
  ['系统与状态', 'sliders', [15, 16, 17, 18, 19]],
]
let pages = groups.flatMap((g) => g[2]),
  nav = []
for (const [name, ico, ids] of groups) {
  $('menu').insertAdjacentHTML('beforeend', '<h3>' + svg(ico) + name + '</h3><div></div>')
  for (let id of ids) {
    let b = document.createElement('button')
    nav[id] = b
    b.textContent = names[id]
    b.dataset.page = id
    b.onclick = () => {
      go(id)
      if (innerWidth <= 940) window.scrollTo(0, 0)
    }
    $('menu').lastChild.append(b)
  }
}
function layout() {
  stage.classList.toggle('paired', mode === 3)
  $('duet').hidden = mode !== 3
  $('eyes').hidden = mode === 3 || palette === 2
  stage.classList.toggle('split', palette === 2)
  stage.classList.toggle('rgb', palette === 1)
  $('compare').hidden = palette !== 2
  const legend = palette !== 0 && [4, 5, 16].includes(page) && gps
  $('key').hidden = !legend
  $('displayInfo').hidden = legend
  $('displayInfo').textContent =
    palette === 0 ? 'MYVU 普通版 · 单绿模拟' : palette === 2 ? '同步回放 · 同一画面' : 'RGB 光机 · 概念模拟'
  Array.from($('palette').children).forEach((b, i) => select(b, i === palette))

  stage.classList.toggle('dual', mode === 2)
  stage.classList.toggle('raw', mode === 1)
  stage.classList.toggle('snow', env === 1)
  stage.classList.toggle('night', env === 2)
  for (let side of ['L', 'R']) {
    const active = pos[0] === side,
      e = $(side)
    e.hidden = mode !== 2 && !active
    if (active && C.parentNode !== e) e.append(C)
    e.querySelector('small').textContent =
      (side === 'L' ? '左眼' : '右眼') + (active ? ' · HUD' : ' · 透视')
  }
  for (let [id, value] of [
    ['pos', positions.indexOf(pos)],
    ['mode', mode],
    ['env', env],
  ])
    Array.from($(id).children).forEach((b, i) => {
      select(b, i === value)
      b.disabled = id === 'env' && (mode === 1 || mode === 3)
    })
  const size = +$('size').value
  stage.style.setProperty('--size', size + '%')
  stage.style.setProperty('--power', $('light').value / 100)
  stage.style.setProperty('--x', pos[0] === 'R' ? '73%' : '27%')
  stage.style.setProperty('--y', pos[1] === 'T' ? '33%' : '67%')
  $('power').value = $('light').value + '%'
  $('width').value = size + '%'
  $('tint').disabled = mode === 1 || mode === 3
  stage.style.setProperty('--tint', 1 - $('tint').value / 100)
  $('tintValue').value = $('tint').value + '%'
  $('size').disabled = mode === 1 || mode === 3 || palette === 2
  $('light').disabled = mode === 1 || mode === 3
  $('wake').hidden = !off
  select($('off'), off)
  $('off').title = off ? '点亮' : '熄屏'
  $('off').setAttribute('aria-label', $('off').title)
  $('ptt').disabled = !online || muted
  select($('ptt'), press)
  $('ptt').title = !online ? '请先恢复队伍连接' : muted ? '请在快捷设置中解除静音' : '按住模拟发言'
  $('title').textContent = names[page]
  C.setAttribute('aria-label', names[page] + (page === 5 ? ' ' + variants[view][0] : ''))
  nav.forEach((b, i) => select(b, i === page))
  $('count').textContent = pad(pages.indexOf(page) + 1) + ' / 20'
}
function update() {
  sample()
  layout()
  actions()
  transport()
  draw()
}
function go(id) {
  if (mode === 3 && id !== 5) mode = 0
  if (mode === 3 && view === 0) view = 2
  page = id
  press = off = helped = false
  voiceUntil = 0
  review = -1
  if (id === 16) online = false
  if (id === 17) gps = false
  if (id === 2 && online && !muted) {
    speaker = '阿林'
    voiceUntil = now + 6
  }
  if ([9, 10].includes(id)) playing = false
  if (id === 8) {
    playing = false
    lifting = true
    if (liftSec >= 120) liftSec = 0
  }
  update()
}
function turn(d) {
  go(pages[(pages.indexOf(page) + d + 20) % 20])
}
function listen(name) {
  speaker = name
  voiceUntil = now + 6
  draw()
}
function ptt(down) {
  if (down && (!online || muted)) return
  if (down) {
    off = false
    voiceUntil = 0
  }
  press = down
  layout()
  draw()
}
$('ptt').onpointerdown = (e) => {
  e.preventDefault()
  $('ptt').setPointerCapture(e.pointerId)
  ptt(true)
}
$('ptt').onlostpointercapture = () => ptt(false)
$('ptt').oncontextmenu = (e) => e.preventDefault()
window.onblur = () => {
  if (press) ptt(false)
}
function toggleRec() {
  if (!camera) return
  recording = !recording
  if (recording) recordSec = 0
  update()
}
function lock() {
  events.push({ time: fmtTime(), from: Math.max(0, recordSec - 30), to: recordSec })
  go(13)
}
function save() {
  pins.push({ loc: me, time: fmtTime(), alt })
  page = 14
  review = pins.length - 1
  update()
}
function mapMode(v) {
  if (mode === 3 && v === 0) mode = 1
  view = v
  angle = 0
  zoom = 1
  go(5)
}
function act(text, fn, cls = '', disabled = false) {
  let b = document.createElement('button')
  b.textContent = text
  b.disabled = disabled
  b.className = cls
  b.onclick = fn
  $('actions').append(b)
  return b
}
function adjust(d) {
  angle = cl(angle + d, -30, 30)
  actions()
  draw()
}
function actions() {
  $('actions').replaceChildren()
  let notes = [
    '滑行中只保留速度和海拔。开启录像或对讲时，角落会出现状态提示。',
    '仪表和速度曲线随回放更新。拖动进度条可对比同一位置的地图。',
    '模拟 4 秒讲话，结束 2 秒后自动收起。',
    '按住对讲键或空格发言，松开后返回当前画面。',
    '北向上。三角形为本人，菱形为队友，虚线为索道。',
    variants[view][1],
    '按直线距离排序。队友是固定的模拟点，过期的位置已隐藏。',
    '集合签到只改变本机演示状态。',
    '这是单独的缆车上行模拟，进入时暂停滑行。',
    '本趟完整回放的模拟成绩。',
    '当天累计数据含 5 趟示例记录和 D14 回放。',
    '模拟录像独立计时，切换页面后仍会继续。',
    '可连接或断开模拟相机。',
    '锁定最近 30 秒，未满 30 秒时保留已有时段。仅模拟片段时间。',
    '收藏点将标记在二维地图上，刷新后清空。',
    '可切换手机和主机的模拟定位源。',
    '断网时隐藏队友，保留本地地图和本人定位。',
    '定位失效后，地图和实时速度暂时隐藏。',
    '只演示确认流程，无网络发送或真实救援功能。',
    '调整视野、定位和语音状态。',
  ]
  if (!online)
    act(
      '恢复队伍连接',
      () => {
        online = true
        go(page === 16 ? 4 : page)
      },
      'fault',
    )
  if (!gps)
    act(
      '恢复定位',
      () => {
        gps = true
        go(page === 17 ? 15 : page)
      },
      'fault',
    )
  if (muted && [2, 3].includes(page))
    act(
      '解除静音',
      () => {
        muted = false
        go(page)
      },
      'fault',
    )
  const link = (id, label = names[id]) => act(label, () => go(id))
  const rec = () => act(recording ? '停止录像' : '开始录像', toggleRec, 'primary', !camera)
  const show = () =>
    act(
      showTeam ? '隐藏队友' : '显示队友',
      () => {
        showTeam = !showTeam
        update()
      },
      '',
      !online,
    )
  const src = () =>
    act('改用' + (source === '手机' ? '主机' : '手机') + '定位', () => {
      source = source === '手机' ? '主机' : '手机'
      update()
    })
  if (!gps && [1, 4, 5, 8, 16].includes(page)) {
    notes[page] = '定位失效，已隐藏实时数据。恢复定位后可继续。'
  } else
    switch (page) {
      case 0:
        link(1)
        link(5)
        act('收藏地点', save, '', !gps)
        rec()
        break
      case 1:
        link(0)
        link(5)
        link(9)
        break
      case 2:
      case 3:
        for (let n of ['阿林', '小宇']) act('模拟' + n + '讲话', () => listen(n), '', !online || muted)
        link(6)
        break
      case 4:
      case 16:
        link(5)
        show()
        act('收藏地点', save)
        break
      case 5:
        variants.forEach(([n], i) => {
          if (mode !== 3 || i > 0) act(n, () => mapMode(i), view === i ? 'active' : '')
        })
        if (view !== 5) {
          let row = document.createElement('div')
          row.className = 'maptools'
          const add = (...args) => row.append(act(...args))
          if (view === 0)
            add('视距 ' + Math.round(530 / zoom) + ' m', () => {
              zoom = zoom === 1 ? 1.5 : zoom === 1.5 ? 0.75 : 1
              update()
            })
          if (view !== 0) {
            add('左转', () => adjust(-10), '', angle <= -30)
            add('右转', () => adjust(10), '', angle >= 30)
          }
          add('地形 ×' + relief.toFixed(1), () => {
            relief = relief === 1 ? 1.5 : relief === 1.5 ? 2 : 1
            update()
          })
          if (view !== 1) row.append(show())
          $('actions').append(row)
        }
        break
      case 6:
        link(7)
        link(2)
        link(18)
        break
      case 7:
        act(
          arrived ? '取消签到' : '模拟到达',
          () => {
            arrived = !arrived
            update()
          },
          'primary',
          !online,
        )
        link(6)
        break
      case 8:
        act(lifting ? '暂停上行' : liftSec >= 120 ? '重新上行' : '继续上行', () => {
          if (liftSec >= 120) liftSec = 0
          lifting = !lifting
          update()
        })
        act('到达上站', () => {
          liftSec = 120
          lifting = false
          update()
        })
        act('从山顶出发', restart, 'primary')
        break
      case 9:
      case 10:
        act('重滑 D14', restart, 'primary')
        link(page === 9 ? 10 : 9)
        break
      case 11:
      case 12:
      case 13:
        if (page === 12 || !camera)
          act(camera ? '断开相机' : '连接相机', () => {
            camera = !camera
            recording = false
            update()
          })
        rec()
        act('锁定片段', lock, '', !recording)
        link(page === 12 ? 11 : 12)
        break
      case 14:
        act('保存当前位置', save, 'primary', !gps)
        if (pins.length)
          act('查看收藏 · ' + pins.length, () => {
            review = review <= 0 ? pins.length - 1 : review - 1
            update()
          })
        link(4)
        break
      case 15:
        src()
        if (gps) link(17, '模拟定位失效')
        link(4)
        break
      case 17:
        link(15)
        break
      case 18:
        if (!helped)
          act(
            '确认模拟求助',
            () => {
              helped = true
              update()
            },
            'primary',
            !online || !gps,
          )
        link(6, helped ? '返回队伍' : '取消')
        break
      case 19:
        act('调节亮度', tune)
        src()
        act(muted ? '恢复对讲' : '对讲静音', () => {
          muted = !muted
          press = false
          voiceUntil = 0
          update()
        })
        show()
        break
    }
  $('note').textContent =
    (mode === 3 && gps ? '顺坡前视与全程地图同步播放。切换视图可对比同一时刻的地形。 ' : '') +
    notes[page].replace('约 500 米', '约 ' + Math.round(530 / zoom) + ' 米')
}
function tune() {
  $('tune').hidden = !$('tune').hidden
  select($('settings'), !$('tune').hidden)
}
$('settings').onclick = tune
$('tuneReset').onclick = () => {
  pos = 'RT'
  $('size').value = 39
  $('light').value = $('tint').value = 100
  update()
}
$('tint').oninput =
  $('size').oninput =
  $('light').oninput =
    () => {
      layout()
      draw()
    }
function setPalette(index) {
  palette = index
  if (index === 2 && mode > 1) mode = 0
  update()
}
Array.from($('palette').children).forEach((b, i) => (b.onclick = () => setPalette(i)))
for (let key of ['env', 'pos', 'mode'])
  Array.from($(key).children).forEach(
    (b, i) =>
      (b.onclick = () => {
        if (key === 'env') env = i
        if (key === 'mode') {
          if (i > 1 && palette === 2) palette = 1
          mode = i
          if (i === 3) {
            view = 2
            angle = 0
            zoom = 1
            go(5)
            return
          }
        }
        if (key === 'pos') {
          if (palette === 2) palette = 1
          pos = positions[i]
          if (mode === 1 || mode === 3) mode = 0
        }
        update()
      }),
  )
$('help').onclick = () => $('manual').showModal()
$('reset').onclick = () => location.reload()
$('prev').onclick = () => turn(-1)
$('next').onclick = () => turn(1)
$('off').onclick = $('wake').onclick = () => {
  off = !off
  update()
}
function immersive(v) {
  stage.classList.toggle('immersive', v)
  document.body.style.overflow = v ? 'hidden' : ''
}
async function full() {
  if (stage.classList.contains('immersive')) {
    if (document.fullscreenElement) await document.exitFullscreen()
    immersive(false)
  } else {
    immersive(true)
    try {
      await stage.requestFullscreen?.()
    } catch {}
  }
}
$('full').onclick = $('exit').onclick = full
document.onfullscreenchange = () => immersive(!!document.fullscreenElement)
let drag
stage.onpointerdown = (e) => {
  if (e.target.closest('button')) return
  stage.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, angle }
}
stage.onpointermove = (e) => {
  if (!drag || page !== 5 || view === 0 || view === 5 || !gps) return
  angle = cl(drag.angle + (e.clientX - drag.x) * 0.23, -30, 30)
  draw()
}
stage.onpointerup = (e) => {
  if (!drag) return
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  drag = null
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) && (page !== 5 || view === 0 || view === 5))
    turn(dx < 0 ? 1 : -1)
  else if (Math.hypot(dx, dy) < 6 && stage.classList.contains('immersive')) full()
  actions()
}
stage.onpointercancel = () => {
  drag = null
}
const timeAt = (d) => {
  let i = distance.findIndex((x) => x >= d)
  return i < 0 ? duration : i === 0 ? 0 : i - 1 + (d - distance[i - 1]) / (distance[i] - distance[i - 1])
}
const trace = samples(160, (t) =>
  [t * 600, 37 - ((heightAt(...at(t)) - elevation(end)) / drop) * 33].join(','),
).join(' ')
$('trace').innerHTML =
  '<defs><clipPath id="region"><rect id="done" width="0" height="40"/></clipPath></defs><polygon fill="#424a50" points="0,40 ' +
  trace +
  ' 600,40"/><polygon clip-path="url(#region)" fill="#a4d976" points="0,40 ' +
  trace +
  ' 600,40"/><polyline fill="none" stroke="#a8b4bb" stroke-width="1.5" points="' +
  trace +
  '"/><path id="cursor" stroke="#f3ffdf" stroke-width="4" d="M0 0V40"/>'
$('seek').max = total
$('seek').oninput = (e) => {
  elapsed = timeAt(+e.target.value)
  if (elapsed >= duration) playing = false
  sample()
  transport()
  draw()
}
for (let i of [0, 1, 3, 4, 5, 7]) {
  let b = document.createElement('button'),
    stop = stops[i]
  b.textContent = stop.name
  b.dataset.index = i
  b.title = metres(Math.round(stop.d)) + ' · ' + metres(elevation(stop.p))
  b.onclick = () => {
    elapsed = timeAt(stop.d)
    playing = false
    if (![4, 5].includes(page)) go(5)
    else update()
  }
  $('checkpoints').append(b)
}
function restart() {
  elapsed = 0
  playing = true
  off = false
  if (page === 5) update()
  else mapMode(0)
}
function toggle() {
  if (elapsed >= duration) elapsed = 0
  off = false
  playing = !playing
  if ([8, 9, 10].includes(page)) go(5)
  else update()
}
$('play').onclick = toggle
$('again').onclick = restart
$('rate').onclick = () => {
  rate = { 1: 2, 2: 4, 4: 8, 8: 16, 16: 1 }[rate]
  transport()
}
function transport() {
  const title = playing
    ? '暂停滑行'
    : elapsed === 0
      ? '开始滑行'
      : elapsed >= duration
        ? '重新滑行'
        : '继续滑行'
  if ($('play').title !== title) {
    $('play').title = title
    $('play').setAttribute('aria-label', title)
    $('play').innerHTML = svg(playing ? 'pause' : 'play') + '<span>' + title + '</span>'
  }
  $('rate').textContent = rate + '×'
  $('clock').textContent = mmss(elapsed)
  $('seek').value = dist
  $('seek').setAttribute('aria-valuetext', metres(Math.round(dist)))
  $('cursor').setAttribute('transform', 'translate(' + cl(progress * 600, 2, 598) + ',0)')
  $('done').setAttribute('width', progress * 600)
  let current = 0
  for (let b of $('checkpoints').children) if (dist + 0.1 >= stops[b.dataset.index].d) current = b
  for (let b of $('checkpoints').children) select(b, b === current)
  $('run').textContent =
    dist >= total - 0.1 ? '已到山脚' : (dist / 1000).toFixed(2) + ' / ' + (total / 1000).toFixed(2) + ' km'
}
window.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('manual').open) return
  if (e.key === 'Escape' && stage.classList.contains('immersive')) {
    full()
    return
  }
  if (e.code === 'Space') {
    e.preventDefault()
    if (!e.repeat) ptt(true)
    return
  }
  if (e.target.matches('input')) return
  if (e.key.startsWith('Arrow')) e.preventDefault()
  if (e.key === 'ArrowLeft') turn(-1)
  if (e.key === 'ArrowRight') turn(1)
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    pos = pos[0] + (e.key === 'ArrowUp' ? 'T' : 'B')
    update()
  }
  if (e.repeat) return
  switch (e.key.toLowerCase()) {
    case 'e':
      pos = (pos[0] === 'R' ? 'L' : 'R') + pos[1]
      update()
      break
    case 'c':
      setPalette((palette + 1) % 3)
      break
    case 'p':
      toggle()
      break
    case 'f':
      full()
      break
    case 'm':
      mapMode(mode === 3 ? (view % 5) + 1 : page === 5 ? (view + 1) % 6 : 0)
      break
    case 'r':
      toggleRec()
      break
  }
}
window.onkeyup = (e) => {
  if (e.code === 'Space') ptt(false)
}
let last = performance.now()
function tick(ms) {
  if (ms - last >= 45) {
    let dt = Math.min(0.25, (ms - last) / 1000)
    last = ms
    now = ms / 1000
    let dirty = press || voiceUntil > now - 0.3
    if (playing) {
      elapsed = Math.min(duration, elapsed + dt * rate)
      sample()
      transport()
      dirty = true
      if (elapsed >= duration) {
        playing = false
        transport()
      }
    }
    if (recording) {
      recordSec += dt
      dirty = true
    }
    if (page === 8 && lifting) {
      liftSec = Math.min(120, liftSec + dt)
      if (liftSec >= 120) {
        lifting = false
        actions()
      }
      dirty = true
    }
    if (dirty) draw()
  }
  requestAnimationFrame(tick)
}
// Start just before the D15 branch so the comparison is visible immediately.
elapsed = 124
env = 2
now = last / 1000
update()
requestAnimationFrame(tick)
