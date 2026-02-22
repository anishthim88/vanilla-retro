# PM Plugin Distribution Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Package the `/pm` skill as a distributable GitHub-hosted Claude Code plugin, enhanced with company objective alignment, installable by any team member with two commands.

**Architecture:** Two parts — (1) enhance `~/.claude/skills/pm/SKILL.md` with a 6th tracking point (company objective alignment) and a new Strategic Alignment PRD section; (2) scaffold a new git repo at `~/pm-skills` with the Claude Code plugin marketplace structure, copy the enhanced skill into it, and push to GitHub.

**Tech Stack:** Markdown, YAML frontmatter, Claude Code plugin system, Git, GitHub

---

### Task 1: Add company objectives tracking point to Phase 2

**Files:**
- Modify: `~/.claude/skills/pm/SKILL.md`

**Step 1: Read the current Phase 2 tracking points**

Run: `grep -n "Track these throughout" ~/.claude/skills/pm/SKILL.md`

Expected: Shows line number of the "Track these throughout" section.

**Step 2: Add the 6th tracking point**

Find this block in the file:
```
**Track these throughout:**
- What problem are we actually solving?
- Who is the user and what do they need?
- What does success look like — specifically?
- What are the risks?
- What is explicitly out of scope?
```

Replace it with:
```
**Track these throughout:**
- What problem are we actually solving?
- Who is the user and what do they need?
- What does success look like — specifically?
- What are the risks?
- What is explicitly out of scope?
- Which company objective does this serve?
```

**Step 3: Verify**

Run: `grep -c "company objective" ~/.claude/skills/pm/SKILL.md`

Expected: `1`

---

### Task 2: Add company objectives question block to Phase 2

**Files:**
- Modify: `~/.claude/skills/pm/SKILL.md`

**Step 1: Find the end of the Phase 2 mental models section**

Run: `grep -n "Five Whys" ~/.claude/skills/pm/SKILL.md`

Expected: Shows line number of the Five Whys entry.

**Step 2: Add the objectives question block after the mental models section**

Find this text:
```
- Five Whys: Keep asking why until you reach the root cause.

---

## Phase 3 — Output Selection
```

Replace with:
```
- Five Whys: Keep asking why until you reach the root cause.

**Company objective alignment — always ask this before Phase 3:**

Before offering output, ask:

> "Which of these company objectives does this feature directly serve?"
>
> - Generate revenue
> - Cost reduction
> - Demand generation
> - InfoSec compliance
> - Legal compliance
> - Risk mitigation
> - None of the above

**Three paths:**

1. **Maps to an objective** — Acknowledge and note it. Captured in the PRD under Strategic Alignment.

2. **PM selects "None of the above"** — Call it out once, clearly, without blocking:
   > *"This feature doesn't directly tie to any of the core company objectives. That doesn't mean it's wrong to build — but it's worth naming explicitly. I'll flag it in the PRD as operationally necessary rather than strategically driven."*
   Then continue. Do not re-raise this after acknowledging it once.

3. **PM disputes the challenge** — Do not re-argue. Accept their reasoning. Log it in the PRD under Strategic Alignment as their stated rationale.

---

## Phase 3 — Output Selection
```

**Step 3: Verify**

Run: `grep -c "Generate revenue" ~/.claude/skills/pm/SKILL.md`

Expected: `1`

---

### Task 3: Add Strategic Alignment to the PRD output format

**Files:**
- Modify: `~/.claude/skills/pm/SKILL.md`

**Step 1: Update the Phase 3 tracking points checklist**

Find:
```
Do not enter this phase until all five tracking points from Phase 2 have been addressed with explicit answers:
- The real problem (confirmed, not just stated)
- The target user and their need
- What does success look like — specifically
- Key risks or constraints
- What is out of scope
```

Replace with:
```
Do not enter this phase until all six tracking points from Phase 2 have been addressed with explicit answers:
- The real problem (confirmed, not just stated)
- The target user and their need
- What does success look like — specifically
- Key risks or constraints
- What is out of scope
- Which company objective this serves (or explicit acknowledgement that it serves none)
```

**Step 2: Update the Phase 3 synthesis bullets**

Find:
```
Write 3–5 bullet points capturing:
- The real problem (which may differ from the stated one)
- The target user and their need
- The proposed approach
- Key risks or constraints
- What is out of scope
```

Replace with:
```
Write 3–5 bullet points capturing:
- The real problem (which may differ from the stated one)
- The target user and their need
- The proposed approach
- Key risks or constraints
- What is out of scope
- Company objective alignment (or note that it's operationally required with no direct strategic mapping)
```

**Step 3: Add Strategic Alignment section to PRD format**

Find:
```
### 1. PRD

Audience: Full product team (design, engineering, marketing, sales).
Tone: Clear, unambiguous, no jargon.

Sections:
## Background
## Problem Statement
```

Replace with:
```
### 1. PRD

Audience: Full product team (design, engineering, marketing, sales).
Tone: Clear, unambiguous, no jargon.

Sections:
## Background
## Strategic Alignment
## Problem Statement
```

**Step 4: Add Strategic Alignment format guidance**

Find:
```
## Common Mistakes
```

Insert before it:
```
### Strategic Alignment Section — format guidance

**If the feature maps to a company objective:**
```
## Strategic Alignment
[Objective name] — [One sentence connecting the feature to the objective and the metric it is expected to move.]
```

**If the feature has no strategic mapping:**
```
## Strategic Alignment
None — operationally required. [PM's stated reason for building despite no direct strategic mapping.]
```

---

```

**Step 5: Verify file integrity**

Run: `grep -n "Strategic Alignment" ~/.claude/skills/pm/SKILL.md`

Expected: At least 3 matches (tracking point, PRD sections list, format guidance).

---

### Task 4: Behavioral test — verify company objectives logic works

**Step 1: Dispatch a subagent WITH the updated skill**

Dispatch a subagent (via Task tool) instructed to load `~/.claude/skills/pm/SKILL.md` and respond to:

> "I want to add a dark mode toggle to our app."

Run a 3-round Q&A simulation. On round 4, answer with a clear product need but no strategic mapping. Verify:
- [ ] The skill asks the company objectives question before Phase 3
- [ ] When "None of the above" is chosen, the skill flags it once and moves on without blocking
- [ ] The PRD Strategic Alignment section appears with "None — operationally required"

**Step 2: Run a second test where the feature DOES map to an objective**

Prompt: "I want to add a Slack notification when an action item is assigned to someone."

Simulate Q&A. Answer the objectives question with "Generate revenue" (or "Demand generation").

Verify:
- [ ] The skill captures the objective
- [ ] PRD Strategic Alignment section shows the correct objective and a rationale sentence

---

### Task 5: Create the plugin repo directory structure

**Files:**
- Create: `~/pm-skills/plugins/pm/.claude-plugin/plugin.json`
- Create: `~/pm-skills/plugins/pm/skills/pm/SKILL.md`
- Create: `~/pm-skills/plugins/pm/README.md`
- Create: `~/pm-skills/README.md`

**Step 1: Create directories**

Run: `mkdir -p ~/pm-skills/plugins/pm/.claude-plugin && mkdir -p ~/pm-skills/plugins/pm/skills/pm`

Expected: No output, exits 0.

**Step 2: Verify**

Run: `find ~/pm-skills -type d`

Expected:
```
/Users/anishtim/pm-skills
/Users/anishtim/pm-skills/plugins
/Users/anishtim/pm-skills/plugins/pm
/Users/anishtim/pm-skills/plugins/pm/.claude-plugin
/Users/anishtim/pm-skills/plugins/pm/skills
/Users/anishtim/pm-skills/plugins/pm/skills/pm
```

---

### Task 6: Write plugin.json

**Files:**
- Create: `~/pm-skills/plugins/pm/.claude-plugin/plugin.json`

**Step 1: Write the file**

Content:
```json
{
  "name": "pm",
  "description": "A seasoned PM advisor that challenges assumptions, prevents build traps, enforces company objective alignment, and produces PRDs, executive briefs, technical briefs, and testing plans.",
  "author": {
    "name": "Anish Tim"
  }
}
```

**Step 2: Verify valid JSON**

Run: `cat ~/pm-skills/plugins/pm/.claude-plugin/plugin.json | python3 -m json.tool`

Expected: Prints the formatted JSON without errors.

---

### Task 7: Copy the enhanced SKILL.md into the plugin

**Files:**
- Create: `~/pm-skills/plugins/pm/skills/pm/SKILL.md`

**Step 1: Copy the file**

Run: `cp ~/.claude/skills/pm/SKILL.md ~/pm-skills/plugins/pm/skills/pm/SKILL.md`

**Step 2: Verify**

Run: `head -5 ~/pm-skills/plugins/pm/skills/pm/SKILL.md`

Expected:
```
---
name: pm
description: Use when a product manager wants a thinking partner...
---
```

Run: `grep -c "Generate revenue" ~/pm-skills/plugins/pm/skills/pm/SKILL.md`

Expected: `1`

---

### Task 8: Write README files

**Files:**
- Create: `~/pm-skills/plugins/pm/README.md`
- Create: `~/pm-skills/README.md`

**Step 1: Write the plugin-level README**

Content for `~/pm-skills/plugins/pm/README.md`:
```markdown
# PM Advisor Skill

A Claude Code skill that acts as a seasoned, skeptical Product Manager advisor.

## What it does

- Challenges every idea as a hypothesis — never agrees at face value
- Asks one question at a time through structured Q&A
- Enforces company objective alignment before any output is produced
- Produces: PRD, Executive Brief, Technical Brief, or Testing Plan

## Usage

Invoke via `/pm` followed by your idea or problem statement:

```
/pm I want to add a notifications feature to the retro board
```

The skill runs a structured Q&A (4–8 questions), then offers output options.

## Company Objective Alignment

Before producing any output, the skill asks which company objective the feature serves:

- Generate revenue
- Cost reduction
- Demand generation
- InfoSec compliance
- Legal compliance
- Risk mitigation

If the feature doesn't map to any objective, it's flagged in the PRD — but the PM is never blocked.
```

**Step 2: Write the root README**

Content for `~/pm-skills/README.md`:
```markdown
# PM Skills — Claude Code Plugin

A Claude Code plugin for Product Managers. Helps teams build the right things by challenging assumptions, enforcing strategic alignment, and producing clean PM artifacts.

## Install

**Step 1: Register this repo as a marketplace (one-time)**
```
/plugin marketplace add anishtim/pm-skills
```

**Step 2: Install the PM skill**
```
/plugin install pm@pm-skills
```

## Update

```
/plugin update pm@pm-skills
```

## Skills included

### `/pm` — PM Advisor

Invoke with any idea or problem statement. The skill will:
1. Challenge your assumptions
2. Run structured Q&A (one question at a time)
3. Ask which company objective the feature serves
4. Produce PRD, Executive Brief, Technical Brief, or Testing Plan

## Contributing

Improve the skill by editing `plugins/pm/skills/pm/SKILL.md` and opening a PR.
```

**Step 3: Verify both files exist**

Run: `ls ~/pm-skills/README.md ~/pm-skills/plugins/pm/README.md`

Expected: Both paths listed, no errors.

---

### Task 9: Initialize git repo and push to GitHub

**Step 1: Initialize git**

Run: `git -C ~/pm-skills init && git -C ~/pm-skills add . && git -C ~/pm-skills commit -m "feat: initial pm advisor plugin with company objective alignment"`

Expected: Commit created successfully.

**Step 2: Create GitHub repo and push**

Run: `gh repo create pm-skills --public --description "Claude Code PM advisor plugin — challenges assumptions, enforces objective alignment, produces PRDs" --source ~/pm-skills --remote origin --push`

Expected: Repo created and code pushed. GitHub URL printed.

**Step 3: Verify the repo is accessible**

Run: `gh repo view anishtim/pm-skills --web` (or just note the URL from Step 2)

---

### Task 10: Verify team install flow

**Step 1: Simulate what a new team member would run**

In a Claude Code session, run:
```
/plugin marketplace add anishtim/pm-skills
```

Expected: Marketplace registered successfully.

```
/plugin install pm@pm-skills
```

Expected: Plugin installed. The pm skill is now available.

**Step 2: Confirm the skill file landed in the right place**

Run: `ls ~/.claude/plugins/cache/`

Expected: A directory for the pm-skills plugin should appear.

**Step 3: Test the installed skill**

Start a new Claude Code session and type:

```
/pm I want to add single sign-on to our platform
```

Expected: The PM skill loads, challenges the premise, and asks exactly one question.
