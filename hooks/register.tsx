import { atom, read, update } from 'claude-code'
import type { Register, RenderChildren } from 'claude-code'

import { icon, node, numbered, warning } from './icons'
import type { IconName } from './icons'
import { parse } from './parse'
import type { Kind, Outcome, Section } from './parse'
import { RULES } from './rules'

const open = atom({ plugin: 'briefing', key: 'open' } as const, {} as Record<string, boolean>)

// Raw colours: design-system names do not paint in a reply. Mid-tones read on
// dark and light pages; tints are see-through so the page shows through.
const C = {
  quiet: '#7d7d7d',
  glyph: '#c4c4c4',
  rail: '#7d7d7d59',
  warn: '#e0a940',
  warnLine: '#e0a94080',
  warnBg: '#d9a23a14',
  danger: '#ef5f63',
  dangerLine: '#ef5f6380',
  dangerBg: '#e5484d14',
  pro: '#ad8fea',
  proLine: '#ad8fea66',
  proBg: '#8e6bd40d',
  ok: '#46b85a',
} as const

// Measured in the desktop app (2026-12-12): Svg width and height are pixels;
// a Box width is in layout units and takes fractions.
const NODE_LOUD = 26
const NODE_QUIET = 24
const GLYPH = 18
const RAIL_QUIET = 0.25
const RAIL_LOUD = 0.5

const OUTCOME: Record<Outcome, { icon: IconName; color: string }> = {
  done: { icon: 'check', color: C.ok },
  partial: { icon: 'half', color: C.glyph },
  waiting: { icon: 'clock', color: C.glyph },
  blocked: { icon: 'pause', color: C.warn },
  failed: { icon: 'cross', color: C.danger },
  running: { icon: 'refresh', color: C.glyph },
  answer: { icon: 'chat', color: C.glyph },
}

const ICON: Record<Kind, IconName> = {
  'read-first': 'alert',
  summary: 'doc',
  answers: 'chat',
  attention: 'hand',
  slips: 'flag',
  next: 'next',
  did: 'checks',
  facts: 'search',
}

const LABEL: Record<Kind, string> = {
  'read-first': 'READ FIRST',
  summary: 'SUMMARY',
  answers: 'ANSWERS',
  attention: 'REQUIRES YOUR ATTENTION',
  slips: 'SLIPS',
  next: 'NEXT',
  did: 'WHAT I DID',
  facts: 'FACTS',
}

type Marker = { source: string; alt: string; size: number; rail: string; railWidth: number }

export const register: Register = on => {
  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)

    return { ...composed, sections: [...composed.sections, { id: 'briefing', text: RULES, scope: 'session' }] }
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (e.surface === 'terminal') return next(e)
    const text: unknown = (e.props as { text?: unknown }).text
    if (typeof text !== 'string') return next(e)
    const b = parse(text)
    if (!b) return next(e)

    const { Box, Text, Markdown, Button, Svg } = $.ui.resolve(e)
    const opened = await read($, open)
    const id = e.requestId

    const glyph = (source: string, alt: string, size = GLYPH) => <Svg source={source} width={size} height={size} alt={alt} />

    const quiet = (kind: Kind, name: IconName = ICON[kind], color: string = C.glyph): Marker => ({
      source: node(name, color, false, color === C.glyph ? C.quiet : color),
      alt: LABEL[kind].toLowerCase(),
      size: NODE_QUIET,
      rail: C.rail,
      railWidth: RAIL_QUIET,
    })
    const loud = (kind: Kind, name: IconName, color: string, line: string): Marker => ({
      source: node(name, color, true),
      alt: LABEL[kind].toLowerCase(),
      size: NODE_LOUD,
      rail: line,
      railWidth: RAIL_LOUD,
    })

    // One row of the briefing: a marker on the rail, the content beside it.
    // The rail runs from the marker to the row's foot, so rows join into one line.
    const row = (m: Marker, isLast: boolean, content: RenderChildren) => (
      <Box flexDirection="row" columnGap={1}>
        <Box width={3} flexShrink={0} flexDirection="column" alignItems="center">
          {glyph(m.source, m.alt, m.size)}
          {isLast ? null : <Box flexGrow={1} width={m.railWidth} backgroundColor={m.rail} minHeight={1} />}
        </Box>
        <Box flexDirection="column" flexGrow={1} paddingBottom={isLast ? 0 : 1}>
          {content}
        </Box>
      </Box>
    )

    const label = (words: string, color?: string, extra?: string) => (
      <Text bold color={color} dimColor={color === undefined}>
        {words}
        {extra ? <Text dimColor> {extra}</Text> : null}
      </Text>
    )

    const toggle = (kind: Kind) => () =>
      update($, open, map => ({ ...map, [`${id}:${kind}`]: !map[`${id}:${kind}`] }))

    const panel = (line: string, bg: string, children: RenderChildren) => (
      <Box flexDirection="column" borderStyle="round" borderColor={line} backgroundColor={bg} paddingX={2} paddingY={1}>
        {children}
      </Box>
    )

    const sub = (name: IconName, words: string) => (
      <Box flexDirection="row" columnGap={1} alignItems="center">
        {glyph(icon(name, C.glyph), words.toLowerCase())}
        {label(words)}
      </Box>
    )

    const attention = (s: Section) => {
      const head = (
        <Box flexDirection="row" columnGap={1} alignItems="center">
          {glyph(warning(C.warn), 'warning')}
          {label(LABEL.attention, C.warn)}
        </Box>
      )
      const a = b.attention
      if (!a || (a.questions.length === 0 && a.groups.length === 0)) {
        return panel(C.warnLine, C.warnBg, [head, <Markdown text={s.body} />])
      }
      const steps = a.groups.reduce((n, g) => n + g.steps.length, 0)
      return panel(C.warnLine, C.warnBg, [
        head,
        a.intro ? <Text dimColor>{a.intro}</Text> : null,
        a.questions.length > 0 ? (
          <Box flexDirection="column" marginTop={1} rowGap={1}>
            {sub('question', `DECIDE (${a.questions.length})`)}
            {a.questions.map(q => {
              const [title = '', ...rest] = q.text.split('\n')
              const more = rest.join('\n').trim()
              return (
                <Box flexDirection="row" columnGap={2} alignItems="flex-start">
                  <Box width={6} flexShrink={0} borderStyle={q.isOld ? 'dashed' : 'round'} borderColor={q.isOld ? C.quiet : undefined} justifyContent="center">
                    <Text bold>{q.id}</Text>
                  </Box>
                  <Box flexDirection="column" flexGrow={1}>
                    <Text>
                      <Text bold>{title.trim()}</Text>
                      {q.since ? <Text dimColor>  open since {q.since}</Text> : null}
                    </Text>
                    {more ? <Markdown text={more} /> : null}
                  </Box>
                </Box>
              )
            })}
          </Box>
        ) : null,
        a.questions.length > 0 && a.groups.length > 0 ? (
          <Box marginTop={1} height={0.125} backgroundColor={C.warnLine} />
        ) : null,
        a.groups.length > 0 ? (
          <Box flexDirection="column" marginTop={1} rowGap={1}>
            {sub('terminal', `DO (${steps} ${steps === 1 ? 'step' : 'steps'})`)}
            {a.groups.map(g => (
              <Box flexDirection="column" rowGap={1} marginTop={1}>
                {g.where ? (
                  <Box flexDirection="row" columnGap={1} alignItems="center" flexWrap="wrap">
                    {glyph(icon('server', C.glyph), 'machine')}
                    <Text bold>{g.where.machine}</Text>
                    <Text> </Text>
                    {glyph(icon('terminal', C.glyph), 'tool')}
                    <Text bold>{g.where.tool}</Text>
                    <Text> </Text>
                    {glyph(icon('user', C.glyph), 'user')}
                    <Text bold>{g.where.user}</Text>
                    {g.where.isAdmin ? <Text> </Text> : null}
                    {g.where.isAdmin ? glyph(icon('shield', C.warn), 'admin') : null}
                    {g.where.isAdmin ? <Text bold color={C.warn}>as admin</Text> : null}
                  </Box>
                ) : null}
                {g.steps.map(st => (
                  <Box flexDirection="row" columnGap={1} alignItems="flex-start">
                    <Box width={3} flexShrink={0} paddingTop={0}>
                      {glyph(numbered(st.n, C.glyph), `step ${st.n}`, 22)}
                    </Box>
                    <Box flexDirection="column" flexGrow={1}>
                      <Markdown text={st.text} />
                    </Box>
                  </Box>
                ))}
              </Box>
            ))}
          </Box>
        ) : null,
      ])
    }

    const part = (s: Section, isLast: boolean) => {
      switch (s.kind) {
        case 'read-first':
          return row(
            loud('read-first', 'alert', C.danger, C.dangerLine),
            isLast,
            panel(C.dangerLine, C.dangerBg, [label(LABEL['read-first'], C.danger), <Markdown text={s.body} />]),
          )
        case 'summary': {
          const o = b.outcome ? OUTCOME[b.outcome] : { icon: 'doc' as IconName, color: C.quiet }
          return row(quiet('summary', o.icon, o.color), isLast, [label(LABEL.summary), <Markdown text={s.body} />])
        }
        case 'attention':
          return row(
            { source: warning(C.warn), alt: 'requires your attention', size: NODE_LOUD, rail: C.warnLine, railWidth: RAIL_LOUD },
            isLast,
            attention(s),
          )
        case 'slips': {
          const isLeak = b.slips.some(x => x.isLeak)
          const color = isLeak ? C.danger : C.pro
          return row(
            loud('slips', isLeak ? 'key' : 'flag', color, isLeak ? C.dangerLine : C.proLine),
            isLast,
            panel(isLeak ? C.dangerLine : C.proLine, C.proBg, [
              label(LABEL.slips, color, `(${b.slips.length})`),
              <Box flexDirection="column" marginTop={1}>
                {b.slips.map(x => (
                  <Box flexDirection="row" columnGap={1} alignItems="flex-start">
                    <Text color={x.isLeak ? C.danger : C.pro}>{x.isLeak ? '◆' : '•'}</Text>
                    <Text color={x.isLeak ? C.danger : undefined}>
                      {x.isLeak ? 'Leak: ' : ''}
                      {x.text}
                    </Text>
                  </Box>
                ))}
              </Box>,
            ]),
          )
        }
        case 'did':
        case 'facts': {
          const isOpen = opened[`${id}:${s.kind}`] === true
          return row(quiet(s.kind), isLast, [
            <Button key={`${id}:${s.kind}`} plain label={LABEL[s.kind]} onPress={toggle(s.kind)}>
              <Box flexDirection="row" columnGap={2} alignItems="flex-start">
                <Box width={12} flexShrink={0}>
                  <Text bold dimColor>
                    {LABEL[s.kind]}
                  </Text>
                </Box>
                <Box flexGrow={1}>
                  <Text dimColor>{s.glance ?? ''}</Text>
                </Box>
                <Text dimColor>{isOpen ? '▴' : '▾'}</Text>
              </Box>
            </Button>,
            isOpen && s.body ? <Markdown text={s.body} /> : null,
          ])
        }
        default:
          return row(quiet(s.kind), isLast, [label(LABEL[s.kind]), <Markdown text={s.body} />])
      }
    }

    return (
      <Box flexDirection="column" rowGap={0}>
        {b.sections.map((s, i) => part(s, i === b.sections.length - 1))}
      </Box>
    )
  })
}
