# briefing

A Claude Code mod that makes Claude answer as a briefing, and draws that briefing in the desktop app.

Every reply follows the same layout. What you need is always on top; the detail is there when you want to dig in.

| Part | When it shows |
| --- | --- |
| READ FIRST | Only when something must be understood before anything else: an earlier mistake, data at risk, something that cannot be undone |
| SUMMARY | Always, with the outcome: done, partial, waiting, blocked, failed, running or answer; a state table when two or more workstreams are running |
| ANSWERS | When a question needs more than the summary |
| REQUIRES YOUR ATTENTION | Only when you must decide or do something. Questions carry IDs (K1, K2...) and are repeated every reply until answered; steps say where they run (machine, tool, user, admin) |
| SLIPS | When Claude broke one of your rules or a guard stopped it; leaked secrets are marked |
| NEXT | Always; for unattended work, when it stops |
| WHAT I DID | Folded: what happened (findings and decisions, with why and what is still open), then an audit trail of one line per action |
| FACTS | Folded: what each ask rests on, checked or marked as inference |

## What it does

- **Adds the layout to Claude's instructions** in every session, so the replies are written this way wherever you read them.
- **Draws the replies** in the Claude desktop app: icons on a rail down the left, a tinted panel with a warning triangle for what needs you, a panel for slips, and folded rows you click to open.
- **Falls back to plain markdown** in a terminal and in the phone app, which does not let mods draw replies (the iPad app is likely the same). The layout is written to read well as text.

## Install

At the prompt of a terminal session:

```
/plugin install briefing --marketplace cogghaus/briefing
```

From a shell:

```
claude plugin install briefing --marketplace cogghaus/briefing
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it work in every session).

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `cogghaus/briefing`, then **Add plugin**.

### After installing

1. Start a new session. A session that was already open may not pick up the mod.
2. Ask Claude anything. It worked if the reply starts with a SUMMARY part: in the desktop app it is drawn with icons on a rail down the left; in a terminal it is the same layout as plain markdown.
3. If it did not, check the mod is on. From a shell, `claude plugin list` should show `briefing@briefing` as enabled.

## Regular Claude chat

The mod runs only in Claude Code. For regular Claude chat on the web, desktop, iPad or phone, paste the layout into your account's instructions: [chat-instructions.md](chat-instructions.md) has the text and where it goes.

## Develop

```
claude plugin validate .
claude plugin test .
```

The layout rules live in `hooks/rules.ts`; the renderer reads exactly those headers, so change the two together.

## License

MIT
