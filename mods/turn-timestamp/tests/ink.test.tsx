import { expect, mock, test } from 'claude-code/testing'

const STAMP = { durationMs: 5, answer: 'ok', when: '2026-12-20 10:00 CST', tools: 0 }

for (const [name, accent, surface, color] of [
  ['with no look, the stamp takes the theme text color', undefined, 'desktop', 'text'],
  ['with a look, the stamp takes its color', '#3fd0e0', 'desktop', '#3fd0e0'],
  ['the terminal draws no look, so it keeps the theme text color', '#3fd0e0', 'terminal', 'text'],
] as const) {
  test(name, async ($, on) => {
    mock.clock(on)
    on('state.get', (_, e) => ({
      value:
        e.key === 'stamps'
          ? { value: [STAMP], version: 1 }
          : accent === undefined
            ? { value: undefined, version: 0 }
            : { value: accent, version: 1 },
    }))
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>engine</Text>
    })
    const site =
      surface === 'terminal'
        ? { component: 'TurnDuration', props: { durationMs: 5 } }
        : { component: 'AssistantMessage', props: { text: 'ok' } }
    const ui = await $.ui.mount({ plugin: 'turn-timestamp', requestId: 'm', surface, ...site } as never)
    const row = await ui.find({ type: 'Text', text: /2026-12-20/ })
    expect(row?.props.color).toBe(color)
    await ui.unmount()
  })
}
