# PM Plugin Distribution Design

**Date:** 2026-02-22
**Status:** Approved

## Overview

Package the existing `/pm` skill as a distributable Claude Code plugin, hosted on GitHub, installable by any team member across the org with two commands. Also enhances the skill with mandatory company objective alignment — preventing teams from building features that don't tie to strategic goals.

---

## Part 1: Plugin Repo Structure

A single GitHub repo serves as both the plugin and the team marketplace, mirroring the `obra/superpowers-marketplace` pattern.

**Repo:** `anishtim/pm-skills` (or `your-org/pm-skills`)

```
pm-skills/
├── plugins/
│   └── pm/
│       ├── .claude-plugin/
│       │   └── plugin.json       # name, description, author
│       ├── skills/
│       │   └── pm/
│       │       └── SKILL.md      # the pm advisor skill (enhanced)
│       └── README.md             # per-plugin docs
└── README.md                     # org-wide install instructions
```

### plugin.json

```json
{
  "name": "pm",
  "description": "A seasoned PM advisor that challenges assumptions, prevents build traps, and enforces company objective alignment before producing PRDs, executive briefs, technical briefs, and testing plans.",
  "author": {
    "name": "Your Name / Org"
  }
}
```

### Team Install (one-time per person)

```
/plugin marketplace add anishtim/pm-skills
/plugin install pm@pm-skills
```

### Updating (when skill is improved)

```
/plugin update pm@pm-skills
```

---

## Part 2: Skill Enhancements

### New Tracking Point in Phase 2

The skill adds a 6th mandatory tracking point to the Q&A:

> **Company objective alignment** — which of the org's core objectives does this feature serve?

The skill presents the objective list and waits for an answer before proceeding:
- Generate revenue
- Cost reduction
- Demand generation
- InfoSec compliance
- Legal compliance
- Risk mitigation
- None of the above

### Three Paths

**Path 1 — Feature maps to an objective**
Captured in the PRD under a new "Strategic Alignment" section (placed after Background). One sentence tying the feature to the objective and the metric it moves.

**Path 2 — Feature doesn't map (PM selects "None")**
The skill calls it out explicitly — one time, clearly — but does not block:

> *"This feature doesn't directly tie to any of the core company objectives. That doesn't mean it's wrong to build — but it's worth naming explicitly. I'll flag it in the PRD as operationally necessary rather than strategically driven."*

PRD records: `Strategic Alignment: None — operationally required. [PM's stated reason]`

**Path 3 — PM disputes the challenge**
Skill acknowledges, does not re-argue. Logs the PM's reasoning in the PRD as context under Strategic Alignment.

### PRD Change — New Section

Added between Background and Problem Statement:

```
## Strategic Alignment
[Objective] — [1-sentence rationale connecting the feature to the objective and the metric it affects]

OR

None — operationally required. [PM's stated reason for building despite no direct strategic mapping]
```

### Updated 6 Tracking Points (Phase 2)

1. What problem are we actually solving?
2. Who is the user and what do they need?
3. What does success look like — specifically?
4. What are the risks?
5. What is explicitly out of scope?
6. Which company objective does this serve?

### Updated PRD Structure

```
## Background
## Strategic Alignment        ← new
## Problem Statement
## Goal
## Acceptance Criteria
## In Scope / Out of Scope
## Design
```

---

## Success Criteria

- Any team member can install the plugin with two commands from any repo
- `/plugin update` picks up skill improvements without manual file copying
- The skill always asks about company objectives before producing output
- Features with no strategic alignment are flagged — not blocked — with the reason captured in the PRD
- The existing skill behaviour (one question at a time, 3-phase flow, 4 output types) is fully preserved
