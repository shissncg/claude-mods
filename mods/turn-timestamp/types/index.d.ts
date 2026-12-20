export type Stamp = { durationMs: number; answer: string; when: string; tools: number }

declare module 'claude-code' {
  interface PluginState {
    /** Published by the neon-backdrop mod, when it is installed. */
    'neon-backdrop': { accent: string }
    'turn-timestamp': { stamps: Stamp[] }
  }
}
