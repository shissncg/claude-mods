import { expect, mock, test } from 'claude-code/testing'

import { phaseAt } from '../hooks/scene'

const BACKDROP = {
  plugin: 'neon-backdrop',
  component: 'Backdrop',
  requestId: 'backdrop',
  surface: 'desktop',
  props: { scene: 'night-drive', plugin: 'neon-backdrop', glass: false },
} as const

test('the grid keeps its place when the speed changes', () => {
  const idle = { mode: 'idle', previous: 'idle', phase: 0.25, since: 0 } as const
  expect(phaseAt(idle, 4500)).toBe(0.75)
  expect(phaseAt(idle, 9000)).toBe(0.25)
})

test('the road follows the turn: working, failed, working, done, idle', async ($, on) => {
  const clock = mock.clock(on)
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'backdrop' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('tool.call', () => ({ result: 'no', isError: true }))
  on('turn.complete', (_, e) => ({ text: e.answer }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount(BACKDROP)
  const source = async () => String((await ui.find({ type: 'Svg' }))?.props.source)
  const CYAN = 'class="rise" opacity="1">\n<linearGradient id="rise-fill"'

  expect(await source()).toContain('roll 9s')
  await $.turn.start({ text: 'hi', turnId: 't1' })
  expect(await source()).toContain('roll 2.6s')
  expect(await source()).toContain(CYAN)
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await source()).toContain('#ff2050')
  await clock.advance(7100)
  expect(await source()).toContain('roll 2.6s')
  await $.turn.complete({ turnId: 't1', reason: 'answer', answer: 'ok', durationMs: 5 } as never)
  expect(await source()).toContain('#00ff80')
  await clock.advance(7100)
  expect(await source()).not.toContain('class="rise"')
  await ui.unmount()
})
