import { expect, test } from 'claude-code/testing'

const FENCE = '```'

const REPLY = [
  '### 🎯 SUMMARY (waiting)',
  'Backups failed twice. I fixed the path.',
  '',
  '### ✋ REQUIRES YOUR ATTENTION',
  '1 new decision, 2 steps on 1 machine',
  '',
  '#### ❓ DECIDE (1)',
  '**K1.** Cut retention to 14 days?',
  'Recommend yes.',
  '',
  '#### 🛠️ DO (2 steps)',
  '**Where:** nas | bash over SSH | sam | admin',
  '1. Run the test.',
  `   ${FENCE}bash`,
  '   sudo backup-test.sh',
  `   ${FENCE}`,
  '2. Send me the last line.',
  '',
  '### 🚩 SLIPS (1)',
  '- [leak] A log tail printed a password. Rotation logged.',
  '',
  '### ⏭️ NEXT',
  'I check the run.',
  '',
  '### ✅ WHAT I DID',
  'Glance: 2 actions, 2 verified. Production: no.',
  '- Fixed the path.',
].join('\n')

const MESSAGE = { plugin: 'briefing', component: 'AssistantMessage', requestId: 'm1' } as const

// Stands for the engine's own drawing of the message.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function engine(on: any) {
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
}

test('a briefing reply is drawn as sections on desktop and mobile', async ($, on) => {
  engine(on)
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...MESSAGE, surface, props: { text: REPLY, isFirstOfReply: true } })
    expect(await ui.find({ type: 'Text', text: /REQUIRES YOUR ATTENTION/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /DECIDE \(1\)/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /as admin/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Leak:/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /engine/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('a question title is its own line, apart from the recommendation', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount({ ...MESSAGE, surface: 'desktop', props: { text: REPLY, isFirstOfReply: true } })
  expect((await ui.find({ type: 'Text', text: /^Cut retention to 14 days\?$/ }))?.text).toBe('Cut retention to 14 days?')
  await ui.unmount()
})

test('what I did starts folded and opens on a press', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount({ ...MESSAGE, surface: 'desktop', props: { text: REPLY, isFirstOfReply: true } })
  expect(await ui.find({ type: 'Markdown', text: /Fixed the path/ })).toBeUndefined()
  await ui.press({ key: 'm1:did' })
  expect(await ui.find({ type: 'Markdown', text: /Fixed the path/ })).toBeDefined()
  await ui.unmount()
})

test('an opened what I did draws nested bullets and the audit trail', async ($, on) => {
  engine(on)
  const text = [
    '### 🎯 SUMMARY (done)',
    'The cache is fixed.',
    '',
    '### ✅ WHAT I DID',
    'Glance: 2 actions, 2 verified. Production: no.',
    '**What happened**',
    '- The cache kept stale pages.',
    '  - Why: the expiry was in seconds, read as minutes.',
    '',
    '**Audit trail**',
    '- Commit abc1234 on fix-cache.',
  ].join('\n')
  const ui = await $.ui.mount({ ...MESSAGE, surface: 'desktop', props: { text, isFirstOfReply: true } })
  await ui.press({ key: 'm1:did' })
  const body = await ui.find({ type: 'Markdown', text: /Audit trail/ })
  expect(body?.text).toMatch(/ {2}- Why: the expiry/)
  expect(body?.text).toMatch(/Commit abc1234/)
  await ui.unmount()
})

test('the terminal and plain replies are left to the engine', async ($, on) => {
  engine(on)
  const term = await $.ui.mount({ ...MESSAGE, surface: 'terminal', props: { text: REPLY, isFirstOfReply: true } })
  expect(await term.find({ type: 'Text', text: /engine/ })).toBeDefined()
  await term.unmount()
  const plain = await $.ui.mount({ ...MESSAGE, surface: 'desktop', props: { text: 'Just a sentence.', isFirstOfReply: true } })
  expect(await plain.find({ type: 'Text', text: /engine/ })).toBeDefined()
  await plain.unmount()
})
