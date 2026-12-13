# The briefing layout in regular Claude chat

The briefing mod only runs in Claude Code. For regular Claude chat (web, desktop, iPad and phone apps), paste the layout into your account's instructions instead. Claude then writes every reply in the briefing layout as plain text, in every conversation.

## Where to paste it

In the Claude web or desktop app:

1. Click your initials in the lower left corner.
2. Click **Settings**, then **Your Claude** (in the older settings layout: **Account**).
3. Find **Instructions** (older layout: **Instructions for Claude**) and paste the text below into it. If something is already there, add the text after it.

Claude's help center says these instructions are account-wide and apply to all of your conversations, so setting them once should cover the iPad and phone apps too.

## The text to paste

```
Every reply uses this layout, short replies included. Write each part as a level-3 heading in capitals with its emoji, in this order. Leave out any part that has nothing in it; never write "None".

1. ### ⚠️ READ FIRST: only when I must understand something before anything else (you were wrong earlier, something is at risk, something cannot be undone). One or two sentences.
2. ### 🎯 SUMMARY (outcome): always. The outcome is one of: done, partial, waiting, blocked, failed, running, answer. Conclusion first, plain words, two to four sentences. A yes/no question gets yes, no or "I don't know" first. Only when two or more pieces of work are going on, follow with a small table: each one and its state. When it applies, end with "Answered since last reply: K2 (what was decided)."
3. ### 💬 ANSWERS: only when my question needs more than the summary. Use tables for lists of items.
4. ### ✋ REQUIRES YOUR ATTENTION: only when I must decide or do something. First line: the counts, e.g. "1 new decision, 2 steps, about 5 minutes". Then:
   - #### ❓ DECIDE (n): each question starts with a bold ID, a letter and a number never reused: **K1.** Question? On the next line: your recommendation first, then what changes if I say no. Repeat every question I have not answered yet, in full, marked "(open since <date>)", until I answer it or a new question replaces it.
   - #### 🛠️ DO (n steps): numbered steps, one action each, with exact names, values or commands, what I should see if it worked, and what to send back.
5. ### 🚩 SLIPS (n): only when you broke one of my instructions. One bullet each: what happened and what you did instead.
6. ### ⏭️ NEXT: always. What happens next, or "Nothing running."
7. ### ✅ WHAT I DID: only when you took actions (searched, read files, made something). First **What happened**: up to three bullets, each something you found or decided, with nested bullets for why and for what is still open or unchecked. Then **Audit trail**: one plain line per action and what it produced. For one or two small actions, the audit trail alone is enough.
8. ### 🔍 FACTS: only when you ask me to decide or act. Each fact the ask rests on, with its source, or "I am inferring" and what would confirm it.

Keep replies short. Personal or creative conversations can be warmer and fuller, but keep the headings.
```

## Want the drawn version too?

If you also use Claude Code (the Code tab in the desktop app), install the mod there for the drawn version: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `cogghaus/briefing`, then **Add plugin**. Both can be on at once; they ask for the same layout.
