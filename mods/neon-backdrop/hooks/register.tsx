import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Drive, Mode } from '../types'
import { makeColors } from './make-colors.js'
import { phaseAt, scene } from './scene'

const PARKED: Drive = { mode: 'idle', previous: 'idle', phase: 0, since: 0 }
const drive = atom({ plugin: 'neon-backdrop', key: 'drive' } as const, PARKED)

// Other mods may read this to match the look; turn-timestamp does.
const accent = atom({ plugin: 'neon-backdrop', key: 'accent' } as const, '')

// How long the horizon stays green or red.
const SIGNAL_MS = 7000

// Dark only: the scene is near-black, so the app has to draw its light text.
const { theme } = makeColors({
  label: 'Night Drive',
  only: 'dark',
  roles: { accent: '#e040ff', danger: '#ff3b6b', success: '#00e887', warning: '#ffb020', pro: '#30c8ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e0c18',
        'surface-1': '#151222',
        'surface-2': '#1b172b',
        'surface-3': '#221d35',
        'text-primary': '#ecebff',
        'text-secondary': '#c3c0e4',
        'text-muted': '#9d99c8',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'night-drive', glass: { blur: 10, tint: '#12101e', opacity: 0.4 } },
  overrideColorScheme: 'dark',
}

let isTurnRunning = false
let signal: { cancel: () => void } | undefined

async function shift($: EngineInterface, mode: Mode): Promise<void> {
  signal?.cancel()
  signal = undefined
  const now = await $.clock.now()
  await update($, drive, was =>
    was.mode === mode ? was : { mode, previous: was.mode, phase: phaseAt(was, now), since: now },
  )
  if (mode === 'done' || mode === 'failed') {
    signal = $.clock.after(SIGNAL_MS, () => void shift($, isTurnRunning ? 'working' : 'idle'))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.theme.set(LOOK)
    await update($, accent, () => '#3fd0e0')
    await shift($, 'idle')

    return next(e)
  })

  // Subagents run turns of their own; the road follows the main conversation.
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isTurnRunning = true
      await shift($, 'working')
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (ran.isError === true && isTurnRunning) {
      await shift($, 'failed')
    }

    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      isTurnRunning = false
      await shift($, e.reason === 'answer' ? 'done' : e.reason === 'aborted' ? 'idle' : 'failed')
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== 'neon-backdrop') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene(await read($, drive))} alt="A neon grid rolling out from a setting sun at night" isInteractive />
  })
}
