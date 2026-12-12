// Which folded sections the person has opened, keyed by `<message id>:<section kind>`.
export type OpenSections = Record<string, boolean>

declare module 'claude-code' {
  interface PluginState {
    briefing: {
      open: OpenSections
    }
  }
}
