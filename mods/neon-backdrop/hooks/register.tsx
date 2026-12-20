import type { Register, ThemeSetArgs } from 'claude-code'

import { SCENE } from './scene'

// Dark only: the glows sit on near-black, so the app has to draw its light text.
const LOOK: ThemeSetArgs = {
  backdrop: { scene: 'neon', glass: { blur: 20, tint: '#12121c', opacity: 0.7 } },
  overrideColorScheme: 'dark',
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.theme.set(LOOK)
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'neon') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Faint magenta, violet and cyan glows on near-black" isInteractive />
  })
}
