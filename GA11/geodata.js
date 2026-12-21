// Metres in a local east/north frame. DEM samples are grid posts, not pixel areas.
const dem = __DATA_elevation__,
  pisteData = __DATA_pistes__,
  liftData = __DATA_lifts__
const mix = (a, b, t) => a + (b - a) * t,
  lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const samples = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const xy = ([lon, lat]) => [(lon - 126.6) * 81000, (lat - 43.4) * 111100]
function heightAt(x, y) {
  const u = cl((0.6 + x / 81000) * 3600 - dem.col, 0, dem.heights[0].length - 1.01)
  const v = cl((0.6 - y / 111100) * 3600 - dem.row, 0, dem.heights.length - 1.01)
  const i = u | 0,
    j = v | 0,
    a = dem.heights[j],
    b = dem.heights[j + 1]
  return mix(mix(a[i], a[i + 1], u - i), mix(b[i], b[i + 1], u - i), v - j)
}
const elevation = (p) => Math.round(heightAt(...p)),
  hyp = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
const projectFeatures = (data) =>
  data.features.map((f) => ({
    name: f.properties.name,
    grade: f.properties.grade,
    points: f.geometry.coordinates.map(xy),
  }))
const runs = projectFeatures(pisteData),
  lifts = projectFeatures(liftData)
const route = runs.find((r) => r.name.startsWith('D14')).points
const start = route[0],
  end = route.at(-1),
  chain = [0]
for (let i = 1; i < route.length; i++) chain.push(chain[i - 1] + hyp(route[i], route[i - 1]))
const total = chain.at(-1),
  drop = elevation(start) - elevation(end)
function along(d) {
  if (d <= 0) return start
  if (d >= total) return end
  const i = chain.findIndex((x) => x >= d)
  return lerp(route[i - 1], route[i], (d - chain[i - 1]) / (chain[i] - chain[i - 1]))
}
const at = (u) => along(u * total),
  lin = at(0.32),
  yu = at(0.71)
const markers = [
  [0, '山顶'],
  [10, 'D9'],
  [14, 'D12'],
  [28, 'D15 岔口'],
  [32, 'D16'],
  [41, 'D15 汇合'],
  [49, 'D11'],
  [56, '山脚'],
]
const stops = markers.map(([i, name]) => ({ d: chain[i], name, p: route[i] }))
const nextStop = () => stops.find((s) => s.d > dist + 1) || stops.at(-1)
function direction(d) {
  let a = along(d - 55),
    b = along(d + 105)
  return Math.atan2(b[0] - a[0], b[1] - a[1])
}
const trailSamples = samples(220, at)
const subs = runs.filter((r) => /^(D9$|D12$|D11$|D13|D15|D16|D10$|D26|D25|D27|挑战)/.test(r.name))
// Precompute 50 m contours once instead of resampling every frame.
const contours = []
for (let y = -650; y < 2500; y += 50)
  for (let x = -1300; x < 5000; x += 50) {
    let cell = [
        [x, y],
        [x + 50, y],
        [x + 50, y + 50],
        [x, y + 50],
      ],
      hs = cell.map((p) => heightAt(...p))
    for (let h = Math.ceil(Math.min(...hs) / 50) * 50; h < Math.max(...hs); h += 50) {
      let q = []
      hs.forEach((a, i) => {
        let j = (i + 1) % 4,
          b = hs[j]
        if (a > h != b > h) q.push([...lerp(cell[i], cell[j], (h - a) / (b - a)), h])
      })
      for (let i = 1; i < q.length; i += 2) contours.push([q[i - 1], q[i]])
    }
  }
