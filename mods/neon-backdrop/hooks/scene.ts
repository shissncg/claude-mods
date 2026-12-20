import type { Drive, Mode } from '../types'

// Night Drive, in a 1600 by 1000 box. The horizon, sun and grid sit low and to the
// right, and everything stays dim, because the conversation is read on top of it.
const HORIZON = 690
const ROAD_X = 1345

// Each grid row is this much further from the horizon than the one before. Scaling
// the whole set by it lands every row on the next one, so the roll loops unseen.
const ROW_RATIO = 1.4

/** Seconds for the grid to roll by one row. */
const ROW_SECONDS: Record<Mode, number> = { idle: 9, working: 2.6, done: 9, failed: 9 }

const GLOW: Record<Mode, string | undefined> = {
  idle: undefined,
  working: '#00ffff',
  done: '#00ff80',
  failed: '#ff2050',
}

/** How far into a row the grid is at `now`. */
export function phaseAt(drive: Drive, now: number): number {
  const rolled = Math.max(0, now - drive.since) / 1000 / ROW_SECONDS[drive.mode]

  return (drive.phase + rolled) % 1
}

function rows(): string {
  let out = ''
  for (let offset = 2.5; offset < 330; offset *= ROW_RATIO) {
    out += `<rect x="-100" y="${offset.toFixed(2)}" width="1800" height="${(offset * 0.012).toFixed(3)}"/>`
  }

  return out
}

function lanes(): string {
  let d = ''
  for (let lane = -22; lane <= 18; lane++) {
    d += `M${ROAD_X + lane * 5} ${HORIZON}L${ROAD_X + lane * 190} 1000`
  }

  return d
}

function scatter(seed: number): number {
  const wide = Math.sin(seed * 127.1) * 43758.5453

  return wide - Math.floor(wide)
}

function stars(): string {
  let out = ''
  for (let i = 0; i < 60; i++) {
    // A sine hash: scattered, but the same sky every time.
    const x = Math.round(scatter(i + 1) * 1600)
    const y = Math.round(scatter(i + 101) * 540)
    out += `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? 1.3 : 0.8}"/>`
  }

  return `<g fill="#e0e0ff" opacity="0.28">${out}</g>`
}

const DEFS = `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0b0a16"/>
<stop offset="0.6" stop-color="#130c22"/>
<stop offset="1" stop-color="#241033"/>
</linearGradient>
<radialGradient id="magenta" cx="0.05" cy="0" r="0.65">
<stop offset="0" stop-color="#ff00ff" stop-opacity="0.15"/>
<stop offset="0.45" stop-color="#ff00ff" stop-opacity="0.045"/>
<stop offset="1" stop-color="#ff00ff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="cyan" cx="1" cy="0.05" r="0.5">
<stop offset="0" stop-color="#00ffff" stop-opacity="0.08"/>
<stop offset="1" stop-color="#00ffff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="halo">
<stop offset="0" stop-color="#ff00ff" stop-opacity="0.26"/>
<stop offset="1" stop-color="#ff00ff" stop-opacity="0"/>
</radialGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffb000"/>
<stop offset="0.5" stop-color="#ff3d8b"/>
<stop offset="1" stop-color="#c800ff"/>
</linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0d0a18"/>
<stop offset="0.35" stop-color="#0d0a18" stop-opacity="0"/>
<stop offset="0.75" stop-color="#0d0a18" stop-opacity="0"/>
<stop offset="1" stop-color="#0d0a18" stop-opacity="0.55"/>
</linearGradient>
<clipPath id="disc"><circle cx="${ROAD_X}" cy="${HORIZON - 30}" r="97"/></clipPath>
<clipPath id="above"><rect width="1600" height="${HORIZON}"/></clipPath>
<clipPath id="below"><rect y="${HORIZON}" width="1600" height="${1000 - HORIZON}"/></clipPath>
</defs>`

// The sun's lower half is under the horizon; the dark bars are its stripes.
const SUN = `<g clip-path="url(#above)">
<circle cx="${ROAD_X}" cy="${HORIZON}" r="300" fill="url(#halo)"/>
<circle cx="${ROAD_X}" cy="${HORIZON - 30}" r="96" fill="url(#sun)" opacity="0.42"/>
<g fill="#1c0e2b" clip-path="url(#disc)">${[[70, 3], [52, 5], [34, 7], [16, 9]]
  .map(([up = 0, thick]) => `<rect x="${ROAD_X - 110}" y="${HORIZON - up}" width="220" height="${thick}"/>`)
  .join('')}</g>
</g>`

const BEHIND = `<rect width="1600" height="1000" fill="url(#sky)"/>${stars()}
<rect width="1600" height="1000" fill="url(#magenta)"/>
<rect width="1600" height="1000" fill="url(#cyan)"/>
${SUN}`

const ROWS = rows()
const LANES = lanes()

// The roll has to speed up as it nears, so it follows the ratio's curve.
const ROLL = [0, 0.25, 0.5, 0.75, 1]
  .map(at => `${at * 100}%{transform:scaleY(${(ROW_RATIO ** at).toFixed(4)})}`)
  .join('')

function glow(mode: Mode, motion: 'rise' | 'fall'): string {
  const color = GLOW[mode]
  if (color === undefined) return ''
  const strength = mode === 'working' ? 0.55 : 1

  return `<g class="${motion}" opacity="${motion === 'rise' ? 1 : 0}">
<linearGradient id="${motion}-fill" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${color}" stop-opacity="0"/>
<stop offset="0.5" stop-color="${color}" stop-opacity="${0.3 * strength}"/>
<stop offset="1" stop-color="${color}" stop-opacity="0"/>
</linearGradient>
<rect y="${HORIZON - 130}" width="1600" height="260" fill="url(#${motion}-fill)"/>
<rect y="${HORIZON - 1}" width="1600" height="2" fill="${color}" opacity="${0.8 * strength}"/>
</g>`
}

export function scene(drive: Drive): string {
  const seconds = ROW_SECONDS[drive.mode]
  const delay = (-drive.phase * seconds).toFixed(2)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice">
<style>
.roll{animation:roll ${seconds}s linear ${delay}s infinite}
.rise{animation:rise 1.2s ease-out}
.fall{animation:fall 1.6s ease-in}
@keyframes roll{${ROLL}}
@keyframes rise{from{opacity:0}to{opacity:1}}
@keyframes fall{from{opacity:1}to{opacity:0}}
</style>
${DEFS}
${BEHIND}
<g clip-path="url(#below)">
<rect y="${HORIZON}" width="1600" height="${1000 - HORIZON}" fill="#0d0a18"/>
<path d="${LANES}" stroke="#ff00ff" stroke-opacity="0.2" fill="none"/>
<g transform="translate(0 ${HORIZON})" fill="#ff00ff" fill-opacity="0.34"><g class="roll">${ROWS}</g></g>
<rect y="${HORIZON}" width="1600" height="${1000 - HORIZON}" fill="url(#haze)"/>
</g>
<rect y="${HORIZON - 1}" width="1600" height="1.5" fill="#ff00ff" opacity="0.4"/>
${glow(drive.previous, 'fall')}
${glow(drive.mode, 'rise')}
</svg>`
}
