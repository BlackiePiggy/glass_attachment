// The playback clock controls all position-dependent displays. PTT and camera use real time.
const pad = (n) => String(Math.floor(n)).padStart(2, '0')
const mmss = (s) => pad(s / 60) + ':' + pad(s % 60)
const metres = (n) => n.toLocaleString('en-US') + ' m'
const values = [
  0, 11, 24, 33, 29, 38, 42, 44, 35, 29, 31, 38, 41, 52, 57, 49, 42, 37, 27, 24, 29, 36, 33, 27, 35, 41, 46,
  43, 39, 45, 47, 38, 32, 37, 41, 33, 25, 21, 23, 32, 36, 42, 39, 46, 49, 43, 38, 42, 45, 39, 35, 38, 30, 17,
  0,
]
const rawSpeed = (u) => {
  let n = u * (values.length - 1),
    i = Math.floor(n)
  return mix(values[i], values[i + 1] ?? 0, n - i)
}
let duration, distance, peak, speeds
function velocity(u) {
  const t = cl(u, 0, 1) * duration
  const i = Math.floor(t)
  return mix(speeds[i], speeds[i + 1] ?? 0, t - i)
}
function rebuildClock(keepSeconds = 0) {
  const prefix = keepSeconds ? distance.slice(0, Math.ceil(keepSeconds) + 1) : null
  const history = prefix && speeds.slice(0, prefix.length)
  duration = Math.round((total / originalLength) * 268)
  distance = [0]
  for (let i = 1; i <= duration; i++)
    distance.push(distance[i - 1] + (rawSpeed((i - 1) / duration) + rawSpeed(i / duration)) / 7.2)
  const gain = total / distance.at(-1)
  speeds = samples(duration, (u) => rawSpeed(u) * gain)
  for (let i = 0; i <= duration; i++) distance[i] *= gain
  if (prefix) {
    // Splice at a whole second beyond the current frame, preserving the
    // distance/time relation of every previously rendered point.
    const k = prefix.length - 1
    const base = distance[k]
    const remaining = total - prefix[k]
    if (remaining > 0 && base < total) {
      const scale = remaining / (total - base)
      for (let i = k + 1; i <= duration; i++) {
        distance[i] = prefix[k] + (distance[i] - base) * scale
        speeds[i] *= scale
      }
      speeds.splice(0, history.length, ...history)
      distance.splice(0, prefix.length, ...prefix)
    }
  }
  distance[duration] = total
  peak = Math.round(Math.max(...speeds))
}
rebuildClock()
let page = 5,
  view = 0,
  pos = 'RT',
  env = 2,
  mode = 0,
  off = false
let elapsed = 0,
  playing = false,
  rate = 1,
  progress,
  alt,
  speed,
  ahead,
  dist,
  now = 0
let online = true,
  gps = true,
  showTeam = false,
  source = '手机',
  muted = false,
  press = false,
  voiceUntil = 0,
  speaker = '阿林'
let camera = true,
  recording = false,
  recordSec = 0,
  events = [],
  pins = [],
  review = -1,
  arrived = false,
  helped = false,
  liftSec = 65,
  lifting = true
const distanceTo = (p) => Math.round(hyp(me, p))
function pointOnTrail(code, meters) {
  const pts = linework.find((l) => shortName(l.run) === code).pts
  return (pts.find((a) => a.s >= meters) || pts.at(-1)).p
}
const lin = pointOnTrail('D15', 154),
  yu = pointOnTrail('D25', 823),
  ning = pointOnTrail('H10追风大道', 1140)
const members = () =>
  [
    [lin, '阿林', 'D15'],
    [yu, '小宇', 'D25'],
    [ning, '宁宁', 'H10'],
  ].sort(([a], [b]) => distanceTo(a) - distanceTo(b))
const fmtTime = () => mmss(14 * 60 + 30 + Math.floor(elapsed / 60))
function sample() {
  let n = Math.floor(elapsed)
  dist = mix(distance[n], distance[Math.min(duration, n + 1)], elapsed - n)
  progress = cl(dist / total, 0, 1)
  activeLeg = legs.findLast((l) => l.d <= dist + 1e-6)
  mainRun = activeLeg.run
  me = at(progress)
  ahead = at(progress + 0.002)
  alt = elevation(me)
  speed = Math.round(velocity(elapsed / duration))
  team = online && (showTeam || rideView())
}
function head(n, a, b = fmtTime()) {
  icon(44, 39, n)
  tx(75, 49, a, 29)
  tx(512, 48, b, 23, 'right')
  bat(548, 39, 76)
  alpha(0.65, () => ln(28, 71, 612, 71))
}
function foot(a, b = '') {
  alpha(0.64, () => ln(28, 407, 612, 407))
  tx(30, 448, a, 22)
  tx(610, 448, b, 22, 'right')
}
function glance() {
  c.save()
  c.translate(pos[0] === 'R' ? 391 : 249, pos[1] === 'T' ? 197 : 244)
  if (gps) {
    c.save()
    c.transform(1, 0, -0.105, 1, 0, 0)
    tx(36, 16, speed, 154, 'right', 700)
    c.restore()
    tx(52, 13, 'km/h', 31)
    for (let j = 0; j < 26; j++)
      alpha(j * 2.2 < speed ? 1 : 0.31, () =>
        path(
          [
            [-133 + j * 11, 49],
            [-130 + j * 11, 37],
          ],
          6,
        ),
      )
    icon(-108, 91, 'mount', 1.13)
    tx(-69, 105, metres(alt), 41)
  } else {
    icon(-87, 20, 'warn', 1.4)
    tx(-48, 33, '定位失效', 36)
    tx(0, 89, '速度  — —', 29, 'center')
  }
  c.restore()
  if (recording) {
    dot(44, 56, 9)
    tx(68, 66, 'REC  ' + mmss(recordSec), 28)
  } else if (page === 11 && !press) {
    icon(45, 51, 'rec')
    tx(76, 61, camera ? '录像待机' : '相机断开', 26)
  }
  if (!online) {
    icon(49, 418, 'warn')
    tx(82, 429, '队伍离线', 29)
  }
}
function voice() {
  const left = voiceUntil - now
  if (!press && left <= 0) return
  alpha(press ? 1 : cl(left / 0.6, 0, 1), () => {
    let y = 423
    arc(58, y, 27, 0, 360, 2.5)
    icon(58, y, press ? 'mic' : 'person')
    tx(100, y + 11, press ? '正在发言' : speaker, 32)
    for (let i = 0; i < 16; i++) {
      let x = (press ? 254 : 189) + i * 7,
        a =
          !press && left < 2 ? 1 : 5 + Math.sin(i * 0.56) ** 2 * 9 + Math.abs(Math.sin(i * 0.9 + 8 * now)) * 9
      ln(x, y - a, x, y + a, 4)
    }
  })
}
function dashboard() {
  head('mount', '北大湖  /  ' + pisteCode(mainRun))
  arc(159, 232, 114, 140, 400, 2)
  for (let i = 0; i <= 40; i++) {
    let a = rad(140 + 6.5 * i),
      r = i % 5 ? 103 : 96
    alpha(i * 2 <= speed ? 1 : 0.42, () =>
      ln(
        159 + r * Math.cos(a),
        232 + r * Math.sin(a),
        159 + 110 * Math.cos(a),
        232 + 110 * Math.sin(a),
        i % 5 ? 2 : 3,
      ),
    )
  }
  arc(159, 232, 120, 140, 140 + speed * 3.25, 6)
  tx(159, 260, speed, 104, 'center', 700)
  tx(159, 297, 'km/h', 25, 'center')
  metric(323, 132, '海拔', alt.toLocaleString('en-US'), 'm')
  metric(323, 231, '本趟距离', (dist / 1000).toFixed(2), 'km')
  metric(493, 231, '落差', elevation(start) - alt, 'm')
  let v = samples(70, (u) => velocity((u * elapsed) / duration))
  plot(36, 379, 566, 49, v)
  foot('第 06 趟    /    ' + mmss(elapsed), '峰值  ' + Math.round(Math.max(...v, speed)) + ' km/h')
}
function roster() {
  head('people', '北大湖小队  /  4 人')
  tx(42, 117, '队友', 20)
  tx(365, 117, '直线距离', 20, 'right')
  tx(600, 117, '位置更新', 20, 'right')
  members().forEach(([p, n], i) =>
    lineItem(
      175 + 74 * i,
      n,
      gps && online ? metres(distanceTo(p)) : '—',
      online ? (p === lin ? '3 秒前' : '6 秒前') : '已离线',
    ),
  )

  foot(
    !online ? '队伍离线' : gps ? '3 人位置有效' : '本人定位失效',
    online ? (muted ? '语音静音' : '语音已连接') : '语音断开',
  )
}
function meet() {
  head('flag', '队伍集合')
  icon(121, 219, 'flag', 2.2)
  arc(121, 219, 70, 0, 360, 3)
  tx(230, 167, '大 G 索下站', 38)
  tx(230, 246, '15:30', 67)
  tx(
    230,
    297,
    '直线距离   ' + (gps ? metres(distanceTo(lifts.find((l) => l.name === '大G').points[0])) : '—'),
    27,
  )
  tx(52, 364, online ? '已到达   ' + (arrived ? 2 : 1) + ' / 4' : '队伍离线', 26)
  foot('阿林发起', arrived ? '我已签到' : '还有 ' + (60 - Math.floor(elapsed / 60)) + ' 分钟')
}
function lift() {
  const liftLine = lifts.find((l) => l.name === '大G').points
  const end = liftLine[0],
    start = liftLine.at(-1),
    drop = elevation(start) - elevation(end)
  let f = liftSec / 120,
    m = Math.round((elevation(start) - elevation(end)) * f),
    x = 75 + 440 * f,
    y = 287 - 154 * f
  head('lift', '大 G 索')
  ln(75, 287, 515, 133, 4)
  arc(75, 287, 8)
  arc(515, 133, 8)
  ln(x, y, x, y + 17, 4)
  icon(x, y + 46, 'lift', 2.5)
  tx(69, 135, metres(elevation(end) + m), 34)
  tx(69, 169, '当前海拔', 22)
  tx(544, 113, elevation(start), 22, 'right')
  tx(594, 380, '距上站还需上升 ' + (drop - m) + ' m', 26, 'right')
  foot(f >= 1 ? '已到上站' : lifting ? '上行中' : '已暂停', '已上升   ' + m + ' m')
}
function result() {
  head('clock', '第 06 趟   /   已结束')
  metric(38, 126, '滑行距离', (total / 1000).toFixed(2), 'km')
  metric(254, 126, '用时', mmss(duration), '')
  metric(449, 126, '落差', drop, 'm')
  plot(43, 320, 548, 105, speeds)
  tx(43, 365, '速度曲线', 23)
  tx(590, 365, '峰值   ' + peak + ' km/h', 26, 'right')
  foot(currentTrip.name, '记录已保存')
}
function day() {
  let runs = [390, 505, 350, 434, 398, drop]
  head('mount', '今日滑行')
  tx(37, 183, (11.9 + total / 1000).toFixed(1), 100)
  tx(245, 182, 'km', 31)
  metric(349, 131, '累计落差', runs.reduce((a, b) => a + b).toLocaleString('en-US'), 'm')
  tx(41, 222, '06 趟    /    滑行  00:' + mmss(1667 + duration), 25)
  runs.forEach((v, i) => {
    let x = 48 + 93 * i
    alpha(i === 5 ? 1 : 0.64, () => c.fillRect(x, 366 - v * 0.18, 62, v * 0.18))
    tx(x + 31, 392, pad(i + 1), 17, 'center')
  })
  foot('每趟垂直落差', '最高   ' + Math.max(peak, 62) + ' km/h')
}
function cam() {
  if (!camera) return msg('rec', '相机未连接', '连接后可开始录像', 'GoPro  /  模拟设备')
  head('rec', '外接相机')
  tx(36, 142, 'GoPro', 44)
  if (recording) dot(45, 205, 8)
  tx(72, 219, pad(recordSec / 3600) + ':' + mmss(recordSec % 3600), 52)
  tx(576, 215, recording ? '录制中' : '待机', 28, 'right')
  metric(40, 302, '相机电量', '68', '%')
  metric(242, 302, '可用空间', '38', 'GB')
  metric(457, 302, '帧率', '30', 'fps')
  foot('相机已连接', '1080p')
}
function drawFrame() {
  c.clearRect(0, 0, 640, 480)
  if (off) return
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = c.fillStyle = G
  if (press || [0, 2, 3, 11].includes(page)) {
    glance()
    voice()
    return
  }
  if (!gps && [1, 4, 5, 8, 16, 17, 20, 21].includes(page))
    return msg('warn', '定位失效', '暂时隐藏速度和位置', '等待重新定位')
  if (page === 20) {
    if (autoFork && mode !== 3 && nextFork() && remaining(nextFork()) > 120) return follow()
    return forkGuide()
  }
  if (page === 21) return nearby()
  switch (page) {
    case 1:
      dashboard()
      break
    case 4:
    case 16:
      overview(true)
      break
    case 5:
      terrainView(view)
      break
    case 6:
      if (!online || !gps || teamView === 'list') roster()
      else if (teamView === 'pan') resortTeam()
      else freeSki()
      break
    case 7:
      meet()
      break
    case 8:
      lift()
      break
    case 9:
      result()
      break
    case 10:
      day()
      break
    case 12:
      cam()
      break
    case 13: {
      let e = events.at(-1)
      if (e)
        msg(
          'lock',
          '事件已锁定',
          e.time + '  ·  事件 ' + pad(events.length),
          '片段 ' + mmss(e.from) + ' 至 ' + mmss(e.to) + '  ·  模拟',
        )
      else msg('lock', '事件锁定', recording ? '锁定最近 30 秒' : '请先开始录像', '本次尚无片段')
      break
    }
    case 14: {
      let p = pins[review]
      if (p)
        msg(
          'pin',
          '地点已保存',
          p.code + '   /   ' + p.time + '   /   ' + metres(p.alt),
          '本机收藏 ' + pad(review + 1) + ' / ' + pad(pins.length),
        )
      else
        msg(
          'pin',
          '保存地点',
          gps ? '北大湖  /  ' + pisteCode(mainRun) + '   ' + metres(alt) : '定位失效',
          '本机收藏 ' + pad(pins.length),
        )
      break
    }
    case 15:
      head('sat', '定位状态')
      tx(36, 152, source + ' GNSS', 39)
      tx(602, 151, gps ? '已定位' : '定位失效', 27, 'right')
      lineItem(222, '水平精度', gps ? '±8 m' : '—', gps ? '1 秒前' : '无信号')
      lineItem(298, '海拔', gps ? metres(alt) : '—', gps ? '有效' : '已隐藏')
      tx(42, 373, '雪场地图已缓存', 24)
      foot(source + '已连接', online ? '队伍在线' : '队伍离线')
      break
    case 17:
      msg('sat', '已恢复定位', metres(alt), '精度 ±8 m')
      break
    case 18:
      msg(
        helped ? 'mark' : 'warn',
        helped ? '求助演示完成' : '向队友求助？',
        !online ? '队伍离线' : !gps ? '定位失效' : helped ? '已模拟共享位置' : '模拟共享本次位置',
        '仅作演示  ·  未实际发送',
      )
      break
    case 19:
      head('gear', '快捷设置')
      lineItem(134, '亮度', $('light').value + '%', '手动')
      lineItem(211, '定位源', source, gps ? '已定位' : '失效')
      lineItem(288, '队内语音', muted ? '静音' : '按住说话', online ? '在线' : '离线')
      tx(42, 369, '地图队友', 26)
      tx(600, 369, team ? '显示' : '隐藏', 24, 'right')
      foot((pos[0] === 'R' ? '右眼' : '左眼') + '    /    单绿', '主机 76%')
      break
  }
}

// Compare two separate HUD renderings. A physical single-eye display only receives one.
function draw() {
  if (mode !== 3) {
    drawFrame()
    return
  }
  if (page >= 20) {
    const keepPage = page
    for (const [canvas, id] of [
      [$('localView'), 20],
      [$('hillView'), 21],
    ]) {
      page = id
      drawFrame()
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, 640, 480)
      ctx.drawImage(C, 0, 0)
    }
    page = keepPage
    return
  }
  const keep = view,
    rot = angle
  for (let [canvas, v] of [
    [$('localView'), 0],
    [$('hillView'), keep],
  ]) {
    view = v
    angle = v === 0 ? 0 : rot
    drawFrame()
    let ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 640, 480)
    ctx.drawImage(C, 0, 0)
  }
  view = keep
  angle = rot
}
