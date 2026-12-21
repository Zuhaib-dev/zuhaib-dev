import { readFile, writeFile } from 'node:fs/promises'
import { json } from 'node:stream/consumers'

function summarize(days) {
  let current = 0
  let longest = 0
  let active = 0
  let total = 0
  for (const count of days) {
    total += count
    if (count) {
      active++
      current++
      longest = Math.max(current, longest)
    } else {
      current = 0
    }
  }
  return [
    ['Contributions', total],
    ['Active days', active],
    ['Current streak', current],
    ['Best streak', longest],
  ]
}

// Leave the animated grid in its own coordinate system, with room for the scores above.
async function addHeader(stats, dark) {
  const file = `dist/github-contribution-grid-snake${dark ? '-dark' : ''}.svg`
  const snake = await readFile(file, 'utf8')
  const background = dark ? '#102f32' : '#f7ebcd'
  const ink = dark ? '#fff3d9' : '#0d3438'
  const accent = dark ? '#f5ba68' : '#b03d25'
  const columns = stats.map(([label, value], index) => `
    <g transform="translate(${110 + index * 220},0)">
      <text y="55" fill="${ink}" font-family="Georgia,serif" font-size="44">${value.toLocaleString('en-US')}</text>
      <text y="84" fill="${accent}" font-family="Arial,sans-serif" font-size="19">${label}</text>
    </g>`).join('')
  const title = stats.map(([label, value]) => `${label} ${value}`).join(', ')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="286" viewBox="0 0 880 286">
  <title>Past year · ${title}</title>
  <rect width="880" height="286" fill="${background}"/>
  <g text-anchor="middle">${columns}
  </g>
  <path d="M220 25v61M440 25v61M660 25v61" stroke="${ink}" opacity=".2"/>
  <g transform="translate(0 94)">${snake.trim()}</g>
  <style>@media (prefers-reduced-motion: reduce) {
    .c { animation: none !important }
    .s, .u { display: none }
  }</style>
</svg>\n`
  await writeFile(file, svg)
}

const calendar = await json(process.stdin)
const days = calendar.weeks.flatMap(week => week.contributionDays.map(day => day.contributionCount))
// Today's streak remains open until the day ends.
if (days.at(-1) === 0) days.pop()
const stats = summarize(days)
await Promise.all([addHeader(stats, false), addHeader(stats, true)])
