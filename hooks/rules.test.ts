import { expect, test } from 'claude-code/testing'
import { RULES } from './rules'

function part(header: string): string {
  return RULES.split('\n').find(line => line.includes(header)) ?? ''
}

test('what I did tells what happened with reasons, then an audit trail', async () => {
  const did = part('### ✅ WHAT I DID')
  expect(did).toMatch(/What happened/)
  expect(did).toMatch(/why/)
  expect(did).toMatch(/Audit trail/)
  expect(did).not.toMatch(/one plain line per action, and what is not verified\.$/)
})

test('summary ends with a state table only when two or more workstreams run', async () => {
  expect(part('### 🎯 SUMMARY')).toMatch(/two or more workstreams/)
})

test('next names when unattended work stops', async () => {
  expect(part('### ⏭️ NEXT')).toMatch(/stop/)
})
