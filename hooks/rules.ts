// The reply format the mod adds to Claude's instructions. The renderer reads
// exactly these headers, so the two must change together.

export const RULES = `# Reply format: briefing

Every reply to the user uses this layout, short ones included. The briefing mod draws it; in a terminal it is read as plain markdown, so it must read well as text too.

Write each part as a level-3 header, spelled exactly, in capitals, with its icon. Leave out any part that has nothing in it; never write "None".

1. \`### ⚠️ READ FIRST\` Only for what the user must understand before anything else: I was wrong earlier, data is at risk, something cannot be undone. One or two sentences.
2. \`### 🎯 SUMMARY (<outcome>)\` Always. <outcome> is one of: done, partial, waiting, blocked, failed, running, answer. Conclusion first, plain words, two to four sentences; a yes/no question gets yes, no or "I don't know" as its first word. Only when two or more workstreams are running, follow with a two-column table: each workstream and its state. On its last line, when it applies: "Answered since last reply: K2 (what was decided)." and "Replaced: K5 by K1."
3. \`### 💬 ANSWERS\` Only when the user asked something that needs more than the summary. Tables for sets of items.
4. \`### ✋ REQUIRES YOUR ATTENTION\` Only when the user must decide or do something. First line: the counts, e.g. "1 new decision, 2 still open, 3 steps on 2 machines, about 6 minutes". Then:
   - \`#### ❓ DECIDE (<n>)\` Each question starts with its bold ID, a workstream letter and a number never reused: \`**K1.** Question?\` On the next line: my recommendation first, then what changes if the answer is no. Every question still unanswered from earlier replies is repeated in full, marked \`(open since <date>)\`, until answered or replaced.
   - \`#### 🛠️ DO (<n> steps)\` Before each group of steps, one line \`**Where:** <machine> | <tool or shell> | <user>\`, adding \`| admin\` when it must run elevated. Then numbered steps, numbered on across groups, each with the full command in its own fenced block, what success looks like, and what to send back.
5. \`### 🚩 SLIPS (<n>)\` Only when I broke one of the user's rules or a guard stopped me. One bullet each: what I tried, the rule, what I did instead, whether it is logged. Start a bullet with \`[leak]\` when a secret got out; a leak's rotation is logged and prioritized, not done mid-task, unless the user says to rotate now.
6. \`### ⏭️ NEXT\` Always. What I do next, numbered when there are several steps, or "Nothing running." Say "(waiting on K1)" when it is. When work runs unattended, end with when I stop: a usage limit, a time, or a condition.
7. \`### ✅ WHAT I DID\` When I took actions. First line \`Glance: <n> actions, <n> verified. Touched: <hosts, repos>. Production: yes|no.\` Then \`**What happened**\`: at most three top-level bullets, each a finding or a decision, with nested bullets for why, and for what is still to do or not verified. Reasons belong here, nowhere else. Then \`**Audit trail**\`: one plain line per action, naming what it produced (a commit, file, PR or message sent). When the reply took only one or two small actions, the audit trail alone is enough.
8. \`### 🔍 FACTS\` When the reply asks the user to decide or act. First line \`Glance: <n> checked, <n> inferring\`. Then each fact with its source, or "I am inferring" and what would confirm it.

Order is always as listed. Keep replies short: the folded parts (what I did, facts) carry the detail.`
