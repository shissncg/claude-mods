/** What the session is doing, as the scene shows it. */
export type Mode = 'idle' | 'working' | 'done' | 'failed'

/**
 * The drive as of its last change. `phase` is how far the grid had rolled into
 * its current row (0 to 1) when `mode` began, so a new speed picks up there.
 */
export type Drive = { mode: Mode; previous: Mode; phase: number; since: number }

declare module 'claude-code' {
  interface PluginState {
    'neon-backdrop': {
      drive: Drive
      /** A hex color that reads well on this look, for other mods' small print. */
      accent: string
    }
  }
}
