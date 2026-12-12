import { expect, test } from 'claude-code/testing'

import { parse } from './parse'

const FENCE = '```'

const FULL = [
  '### ⚠️ READ FIRST',
  'I was wrong yesterday: the offsite copy was not running.',
  '',
  '### 🎯 SUMMARY (waiting)',
  'Backups on nas failed twice. I fixed the path.',
  'Answered since last reply: K2, offsite stays at 90 days.',
  '',
  '### ✋ REQUIRES YOUR ATTENTION',
  '1 new decision, 1 still open, 3 steps on 2 machines, about 6 minutes',
  '',
  '#### ❓ DECIDE (2)',
  '**K1.** Cut snapshot retention from 30 days to 14?',
  'Recommend yes: frees about 2 TB.',
  '',
  '**K3.** Move the offsite window to 03:00? (open since 10 Dec)',
  'Recommend yes.',
  '',
  '#### 🛠️ DO (3 steps)',
  '**Where:** nas | bash over SSH | sam',
  '1. Run the test backup.',
  `   ${FENCE}bash`,
  '   sudo backup-test.sh',
  `   ${FENCE}`,
  '2. Send me the last line.',
  '',
  '**Where:** laptop | PowerShell | sam | admin',
  '3. Restart the watcher.',
  '',
  '### 🚩 SLIPS (2)',
  '- [leak] A log tail printed a repo password. Rotation logged.',
  '- Edited backup.sh before reading it.',
  '',
  '### ⏭️ NEXT',
  "I check tonight's run.",
  '',
  '### ✅ WHAT I DID',
  'Glance: 6 actions, 5 verified. Production: no.',
  '- Fixed the path.',
  '',
  '### 🔍 FACTS',
  'Glance: 4 checked, 0 inferring',
  '- backup.sh:12',
].join('\n')

test('a reply with no briefing headers is left alone', async () => {
  expect(parse('Yes, done. The file is saved.')).toBeNull()
})

test('sections come back in display order with their kinds', async () => {
  const b = parse(FULL)
  expect(b?.sections.map(s => s.kind)).toEqual([
    'read-first',
    'summary',
    'attention',
    'slips',
    'next',
    'did',
    'facts',
  ])
})

test('the summary tag is the outcome', async () => {
  expect(parse(FULL)?.outcome).toBe('waiting')
})

test('a glance line is lifted out of the body', async () => {
  const did = parse(FULL)?.sections.find(s => s.kind === 'did')
  expect(did?.glance).toBe('6 actions, 5 verified. Production: no.')
  expect(did?.body).toBe('- Fixed the path.')
})

test('questions keep their ids and old ones their date', async () => {
  const q = parse(FULL)?.attention?.questions ?? []
  expect(q.map(x => x.id)).toEqual(['K1', 'K3'])
  expect(q[0]?.isOld).toBe(false)
  expect(q[0]?.text).toContain('Recommend yes: frees about 2 TB.')
  expect(q[1]?.isOld).toBe(true)
  expect(q[1]?.since).toBe('10 Dec')
})

test('steps are grouped by where they run', async () => {
  const groups = parse(FULL)?.attention?.groups ?? []
  expect(groups.length).toBe(2)
  expect(groups[0]?.where).toEqual({
    machine: 'nas',
    tool: 'bash over SSH',
    user: 'sam',
    isAdmin: false,
  })
  expect(groups[0]?.steps.map(s => s.n)).toEqual([1, 2])
  expect(groups[0]?.steps[0]?.text).toContain('sudo backup-test.sh')
  expect(groups[1]?.where?.isAdmin).toBe(true)
  expect(groups[1]?.steps.map(s => s.n)).toEqual([3])
})

test('the attention intro is the count line', async () => {
  expect(parse(FULL)?.attention?.intro).toBe(
    '1 new decision, 1 still open, 3 steps on 2 machines, about 6 minutes',
  )
})

test('slips mark a leak', async () => {
  const slips = parse(FULL)?.slips ?? []
  expect(slips.map(s => s.isLeak)).toEqual([true, false])
  expect(slips[0]?.text).toBe('A log tail printed a repo password. Rotation logged.')
})

test('hidden html comments never reach a section body', async () => {
  const b = parse('<!-- briefing:calibrate -->\n### 🎯 SUMMARY (done)\nAll good.')
  expect(b?.sections[0]?.body).toBe('All good.')
})

test('plain headers in any case and order are read and reordered', async () => {
  const b = parse('## Next\nNothing running.\n\n## summary (answer)\nYes.')
  expect(b?.sections.map(s => s.kind)).toEqual(['summary', 'next'])
  expect(b?.outcome).toBe('answer')
})
