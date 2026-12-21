const fs = require('node:fs')
process.chdir(__dirname)
const read = (f) => fs.readFileSync(f, 'utf8')
const data = (f) => 'data:image/png;base64,' + fs.readFileSync('scene/' + f + '.png').toString('base64')
fs.writeFileSync(
  'MYVU.html',
  read('index.in')
    .replace('__CSS__', () => read('style.css'))
    .replace('__DAY__', () => data('alps'))
    .replace('__NIGHT__', () => data('night'))
    .replace('__JS__', () =>
      ['drawing', 'geodata', 'terrain', 'hud', 'app']
        .map((n) =>
          read(n + '.js').replace(/__DATA_(\w+)__/g, (_, file) =>
            read('data/' + file + (file === 'elevation' ? '.json' : '.geojson')),
          ),
        )
        .join('\n;\n'),
    ),
)
