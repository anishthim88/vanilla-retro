# PM Plugin v2 Design

**Date:** 2026-02-22
**Status:** Approved

## Overview

Two improvements to the existing `pm` Claude Code plugin:

1. **Open-ended company objectives** — replace the fixed 6-item objectives list in the PM advisor skill with a free-text question
2. **`/pm-review` command** — a new slash command that critiques existing PRDs, tickets, or briefs pasted directly by the PM

---

## Change 1: Open-ended company objectives

### What changes

In `~/.claude/skills/pm/SKILL.md` and `~/pm-skills/plugins/pm/skills/pm/SKILL.md`:

Replace the fixed objectives block:
```
> "Which of these company objectives does this feature directly serve?"
>
> - Generate revenue
> - Cost reduction
> - Demand generation
> - InfoSec compliance
> - Legal compliance
> - Risk mitigation
> - None of the above
```

With a single open-ended question:
```
> "What company objective or KPI does this feature serve? This could be an OKR, a revenue target, a compliance requirement, a retention goal — anything your leadership tracks. If there isn't one, just say so."
```

### New behaviour — two paths (replacing the old three)

**Path 1 — PM states an objective**
Captured verbatim in the PRD under Strategic Alignment. No validation or challenging — the PM knows their business.

**Path 2 — PM says there isn't one**
Flag it once, clearly, without blocking:
> *"There's no direct strategic mapping for this feature. That doesn't mean it's wrong to build — but it's worth naming explicitly. I'll flag it in the PRD as operationally required."*
Then continue. PRD Strategic Alignment: `None — operationally required. [PM's stated reason.]`

The "PM disputes" path is removed — nothing to dispute with an open question.

### Also update

- Remove the 3-path section entirely, replace with 2-path
- Update Phase 3 gate condition: "Which company objective this serves (or explicit acknowledgement that it serves none)" — wording stays, logic simplified
- Update Strategic Alignment format guidance: remove the "PM disputes" template, keep "mapped" and "none" templates

---

## Change 2: `/pm-review` command

### What it is

A Claude Code slash command invoked as `/pm-review` with pasted PRD/ticket/brief text as the argument. Uses the same PM advisor persona but in critique mode — one pass, no Q&A.

### File location

`~/pm-skills/plugins/pm/commands/pm-review.md`

### Behaviour

Reads `$ARGUMENTS` (the pasted text) and produces a structured critique under four headings:

**1. What's missing**
Things absent entirely: problem statement, success metric, acceptance criteria, stated user, strategic alignment.

**2. What's framed wrong**
Structural problems: solution described as a problem, success defined as shipping rather than an outcome, acceptance criteria that can't be tested, scope too vague to build from.

**3. Assumptions that need challenging**
The 2–3 most important things being treated as true that deserve a question — same probes the skill would ask in a live session.

**4. Verdict**
One of three ratings:
- **Ready for engineering** — minor gaps only, call them out
- **Needs work** — specific sections must be revised before handoff
- **Back to problem definition** — the feature itself needs re-examination before any spec work

After the critique, one offer: *"Want me to rewrite any specific section?"* No automatic rewriting.

### Command frontmatter

```yaml
description: Critique an existing PRD, ticket, or brief — paste the text as the argument
argument-hint: <pasted PRD or ticket text>
allowed-tools: []
```

No tools needed — pure text analysis.

---

## Files affected

| File | Change |
|---|---|
| `~/.claude/skills/pm/SKILL.md` | Replace fixed objectives list with open-ended question, simplify to 2 paths |
| `~/pm-skills/plugins/pm/skills/pm/SKILL.md` | Same — keep in sync with local copy |
| `~/pm-skills/plugins/pm/commands/pm-review.md` | New file — the /pm-review slash command |

---

## Success criteria

- The objectives question produces natural, varied answers across different teams and orgs
- No PM is blocked when they can't state an objective
- `/pm-review` produces a critique that is specific to the pasted text — not generic
- The verdict accurately reflects whether the spec is ready
- The "rewrite" offer fires once at the end, not automatically
