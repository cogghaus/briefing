// Reads a reply written in the briefing format into its parts.
// Pure: no `$`, so the tests can drive it directly.

export type Kind =
  | 'read-first'
  | 'summary'
  | 'answers'
  | 'attention'
  | 'slips'
  | 'next'
  | 'did'
  | 'facts'

export type Outcome = 'done' | 'partial' | 'waiting' | 'blocked' | 'failed' | 'running' | 'answer'

export type Where = { machine: string; tool: string; user: string; isAdmin: boolean }
export type Step = { n: number; text: string }
export type StepGroup = { where: Where | null; steps: Step[] }
export type Question = { id: string; isOld: boolean; since: string | null; text: string }
export type Slip = { isLeak: boolean; text: string }

export type Section = {
  kind: Kind
  tag: string | null
  glance: string | null
  body: string
}

export type Attention = {
  intro: string
  questions: Question[]
  groups: StepGroup[]
}

export type Briefing = {
  sections: Section[]
  outcome: Outcome | null
  attention: Attention | null
  slips: Slip[]
}

export const ORDER: Kind[] = [
  'read-first',
  'summary',
  'answers',
  'attention',
  'slips',
  'next',
  'did',
  'facts',
]

const NAMES: [RegExp, Kind][] = [
  [/^read first$/, 'read-first'],
  [/^summary$/, 'summary'],
  [/^answers?$/, 'answers'],
  [/^requires your attention$/, 'attention'],
  [/^slips?$/, 'slips'],
  [/^next$/, 'next'],
  [/^what i did$/, 'did'],
  [/^facts$/, 'facts'],
]

const OUTCOMES: Outcome[] = ['done', 'partial', 'waiting', 'blocked', 'failed', 'running', 'answer']

// A header line: hashes, an optional icon, the name, an optional "(tag)".
const HEADER = /^(#{2,4})\s+(?:[^\p{L}\p{N}\s]+\s*)?([\p{L} ]+?)\s*(?:\(([^)]*)\))?\s*$/u

function kindOf(name: string): Kind | null {
  const n = name.trim().toLowerCase()
  for (const [re, kind] of NAMES) {
    if (re.test(n)) return kind
  }
  return null
}

function trimBlank(lines: string[]): string[] {
  let a = 0
  let b = lines.length
  while (a < b && (lines[a] ?? '').trim() === '') a++
  while (b > a && (lines[b - 1] ?? '').trim() === '') b--
  return lines.slice(a, b)
}

export function parse(text: string): Briefing | null {
  const lines = text.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split('\n')
  const found: { kind: Kind; tag: string | null; lines: string[] }[] = []
  let current: { kind: Kind; tag: string | null; lines: string[] } | null = null
  const lead: string[] = []
  let inFence = false

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    const m = inFence ? null : HEADER.exec(line)
    const kind = m && (m[1] ?? '').length <= 3 ? kindOf(m[2] ?? '') : null
    if (m && kind) {
      current = { kind, tag: m[3]?.trim() || null, lines: [] }
      found.push(current)
      continue
    }
    if (current) current.lines.push(line)
    else lead.push(line)
  }

  if (!found.some(s => s.kind === 'summary')) return null

  const sections: Section[] = found.map(s => {
    let body = trimBlank(s.lines)
    let glance: string | null = null
    const g = /^glance:\s*(.*)$/i.exec((body[0] ?? '').trim())
    if (g) {
      glance = (g[1] ?? '').trim()
      body = trimBlank(body.slice(1))
    }
    return { kind: s.kind, tag: s.tag, glance, body: body.join('\n') }
  })

  const leadText = trimBlank(lead).join('\n')
  const summary = sections.find(s => s.kind === 'summary')
  if (summary && leadText) summary.body = `${leadText}\n\n${summary.body}`.trim()

  sections.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))

  const tag = summary?.tag?.toLowerCase() ?? null
  const outcome = (OUTCOMES as string[]).includes(tag ?? '') ? (tag as Outcome) : null

  const att = sections.find(s => s.kind === 'attention')
  const slipSection = sections.find(s => s.kind === 'slips')

  return {
    sections,
    outcome,
    attention: att ? parseAttention(att.body) : null,
    slips: slipSection ? parseSlips(slipSection.body) : [],
  }
}

function parseAttention(body: string): Attention {
  const lines = body.split('\n')
  const intro: string[] = []
  const decide: string[] = []
  const doLines: string[] = []
  let part: 'intro' | 'decide' | 'do' = 'intro'
  let inFence = false

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    const m = inFence ? null : /^####\s+(?:[^\p{L}\s]+\s*)?([\p{L} ]+?)\s*(?:\([^)]*\))?\s*$/u.exec(line)
    const name = m?.[1]?.trim().toLowerCase()
    if (name === 'decide') {
      part = 'decide'
      continue
    }
    if (name === 'do') {
      part = 'do'
      continue
    }
    if (part === 'intro') intro.push(line)
    else if (part === 'decide') decide.push(line)
    else doLines.push(line)
  }

  return {
    intro: trimBlank(intro).join('\n'),
    questions: parseQuestions(decide),
    groups: parseSteps(doLines),
  }
}

const QUESTION = /^\*\*([A-Z]{1,3}\d+)\.?\*\*\.?\s*(.*)$/

function parseQuestions(lines: string[]): Question[] {
  const out: { id: string; lines: string[] }[] = []
  for (const line of lines) {
    const m = QUESTION.exec(line.trim())
    if (m) {
      out.push({ id: m[1] ?? '', lines: [m[2] ?? ''] })
    } else {
      out[out.length - 1]?.lines.push(line)
    }
  }
  return out.map(q => {
    let text = trimBlank(q.lines).join('\n')
    const since = /\(open since ([^)]+)\)/i.exec(text)
    if (since) text = text.replace(since[0], '').replace(/[ \t]+\n/g, '\n').replace(/[ \t]+$/gm, '')
    return { id: q.id, isOld: since !== null, since: since ? (since[1] ?? '').trim() : null, text: text.trim() }
  })
}

const WHERE = /^\*\*where:?\*\*:?\s*(.*)$/i
const STEP = /^(\d+)\.\s+(.*)$/

function parseWhere(rest: string): Where {
  const parts = rest.split('|').map(p => p.trim()).filter(Boolean)
  const isAdmin = parts.slice(3).some(p => /^(admin|sudo|root|elevated)$/i.test(p))
  return { machine: parts[0] ?? '', tool: parts[1] ?? '', user: parts[2] ?? '', isAdmin }
}

function parseSteps(lines: string[]): StepGroup[] {
  const groups: StepGroup[] = []
  let step: { n: number; lines: string[] } | null = null
  let inFence = false

  const group = (): StepGroup => {
    const last = groups[groups.length - 1]
    if (last) return last
    const first: StepGroup = { where: null, steps: [] }
    groups.push(first)
    return first
  }
  const close = () => {
    if (step) group().steps.push({ n: step.n, text: dedent(trimBlank(step.lines)).join('\n') })
    step = null
  }

  for (const line of lines) {
    const isFenceLine = /^\s*(```|~~~)/.test(line)
    if (!inFence) {
      const w = WHERE.exec(line.trim())
      if (w) {
        close()
        groups.push({ where: parseWhere(w[1] ?? ''), steps: [] })
        continue
      }
      const s = STEP.exec(line)
      if (s) {
        close()
        step = { n: Number(s[1]), lines: [s[2] ?? ''] }
        continue
      }
    }
    if (isFenceLine) inFence = !inFence
    if (step) step.lines.push(line)
  }
  close()
  return groups.filter(g => g.steps.length > 0 || g.where)
}

function dedent(lines: string[]): string[] {
  if (lines.length <= 1) return lines
  const rest = lines.slice(1).filter(l => l.trim() !== '')
  const pad = Math.min(...rest.map(l => /^ */.exec(l)![0].length), 3)
  return [lines[0] ?? '', ...lines.slice(1).map(l => l.slice(Math.min(pad, /^ */.exec(l)![0].length)))]
}

function parseSlips(body: string): Slip[] {
  const out: Slip[] = []
  for (const raw of body.split('\n')) {
    const m = /^\s*[-*]\s+(.*)$/.exec(raw)
    if (m) {
      const item = m[1] ?? ''
      const leak = /^\[leak\]\s*/i.exec(item)
      out.push({ isLeak: leak !== null, text: leak ? item.slice(leak[0].length) : item })
    } else if (raw.trim()) {
      const last = out[out.length - 1]
      if (last) last.text += ` ${raw.trim()}`
    }
  }
  if (out.length === 0 && body.trim()) {
    const t = body.trim()
    const leak = /^\[leak\]\s*/i.exec(t)
    out.push({ isLeak: leak !== null, text: leak ? t.slice(leak[0].length) : t })
  }
  return out
}
