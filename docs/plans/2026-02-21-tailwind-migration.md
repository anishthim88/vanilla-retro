# Tailwind + Lovable UI Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Migrate the client from plain CSS to Tailwind CSS, adopting the Lovable-generated design system for a polished retro board UI.

**Architecture:** Install Tailwind + design utilities into `client/`, replace `index.css` with Lovable's token-based design system, then rewrite all 6 UI components using Tailwind classes while keeping all socket/API logic and test behavior intact. The Lovable source is at `/tmp/team-spark` for reference.

**Tech Stack:** React 18, Vite, Tailwind CSS 3, clsx, tailwind-merge, class-variance-authority, tailwindcss-animate

---

### Task 1: Install Tailwind and create config files

**Files:**
- Modify: `client/package.json` (add deps)
- Create: `client/tailwind.config.js`
- Create: `client/postcss.config.js`

**No tests for this task** — pure build config. Verify by running the dev build.

---

**Step 1: Install dependencies**

```bash
cd /Users/anishtim/workspace/client && npm install tailwindcss@3 postcss autoprefixer clsx tailwind-merge class-variance-authority tailwindcss-animate
```

Expected: packages installed, no errors.

**Step 2: Create `client/tailwind.config.js`**

```js
import tailwindAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        col: {
          mad: 'hsl(var(--col-mad))',
          sad: 'hsl(var(--col-sad))',
          glad: 'hsl(var(--col-glad))',
          action: 'hsl(var(--col-action))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', maxHeight: '0' },
          '100%': { opacity: '1', maxHeight: '200px' },
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [tailwindAnimate],
};
```

**Step 3: Create `client/postcss.config.js`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

**Step 4: Verify Tailwind is wired up**

```bash
cd /Users/anishtim/workspace/client && npx tailwindcss --help 2>&1 | head -5
```

Expected: Tailwind CLI help text (confirms install).

**Step 5: Commit**

```bash
git -C /Users/anishtim/workspace add client/package.json client/package-lock.json client/tailwind.config.js client/postcss.config.js
git -C /Users/anishtim/workspace commit -m "build: add Tailwind CSS, PostCSS, and animation dependencies"
```

---

### Task 2: Design system — index.css, lib/utils.js, lib/retro.js

**Files:**
- Overwrite: `client/src/index.css`
- Create: `client/src/lib/utils.js`
- Create: `client/src/lib/retro.js`

**No tests for this task** — utilities tested implicitly via component tests.

---

**Step 1: Overwrite `client/src/index.css` with Lovable's design system**

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 230 30% 98%;
    --foreground: 230 25% 10%;
    --card: 0 0% 100%;
    --card-foreground: 230 25% 10%;
    --popover: 0 0% 100%;
    --popover-foreground: 230 25% 10%;
    --primary: 245 72% 59%;
    --primary-foreground: 0 0% 100%;
    --secondary: 225 20% 95%;
    --secondary-foreground: 230 25% 10%;
    --muted: 225 15% 94%;
    --muted-foreground: 225 10% 50%;
    --accent: 225 20% 95%;
    --accent-foreground: 230 25% 10%;
    --destructive: 0 72% 51%;
    --destructive-foreground: 0 0% 100%;
    --border: 225 15% 90%;
    --input: 225 15% 90%;
    --ring: 245 72% 59%;
    --radius: 0.75rem;
    --col-mad: 350 89% 60%;
    --col-sad: 199 89% 48%;
    --col-glad: 152 76% 44%;
    --col-action: 263 70% 50%;
    --gradient-home: linear-gradient(135deg, hsl(245 72% 59% / 0.08) 0%, hsl(199 89% 48% / 0.06) 50%, hsl(152 76% 44% / 0.06) 100%);
    --gradient-primary: linear-gradient(135deg, hsl(245 72% 59%) 0%, hsl(263 70% 50%) 100%);
    --gradient-mad: linear-gradient(135deg, hsl(350 89% 60% / 0.12) 0%, hsl(350 89% 60% / 0.04) 100%);
    --gradient-sad: linear-gradient(135deg, hsl(199 89% 48% / 0.12) 0%, hsl(199 89% 48% / 0.04) 100%);
    --gradient-glad: linear-gradient(135deg, hsl(152 76% 44% / 0.12) 0%, hsl(152 76% 44% / 0.04) 100%);
    --gradient-action: linear-gradient(135deg, hsl(263 70% 50% / 0.12) 0%, hsl(263 70% 50% / 0.04) 100%);
    --shadow-card: 0 1px 3px 0 rgba(0,0,0,0.04), 0 1px 2px -1px rgba(0,0,0,0.04);
    --shadow-card-hover: 0 12px 28px -6px rgba(0,0,0,0.08), 0 4px 10px -4px rgba(0,0,0,0.04);
    --shadow-column: 0 4px 20px -4px rgba(0,0,0,0.06);
    --shadow-modal: 0 25px 60px -12px rgba(0,0,0,0.15);
    --shadow-navbar: 0 1px 0 0 rgba(0,0,0,0.04);
    --shadow-glow-primary: 0 0 30px -5px hsl(245 72% 59% / 0.35);
  }

  .dark {
    --background: 230 25% 7%;
    --foreground: 210 40% 98%;
    --card: 230 25% 10%;
    --card-foreground: 210 40% 98%;
    --primary: 245 72% 65%;
    --secondary: 230 20% 15%;
    --secondary-foreground: 210 40% 98%;
    --muted: 230 20% 15%;
    --muted-foreground: 225 10% 55%;
    --accent: 230 20% 15%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 63% 31%;
    --destructive-foreground: 210 40% 98%;
    --border: 230 20% 18%;
    --input: 230 20% 18%;
    --ring: 245 72% 65%;
  }
}

@layer base {
  * { @apply border-border; }
  body {
    @apply bg-background text-foreground antialiased;
    font-family: 'Inter', system-ui, sans-serif;
  }
}

@layer utilities {
  .hover-lift {
    @apply transition-all duration-300 ease-out;
    box-shadow: var(--shadow-card);
  }
  .hover-lift:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-card-hover);
  }
  .press-scale { @apply transition-all duration-150 active:scale-[0.96]; }
  .gradient-home { background: var(--gradient-home); }
  .gradient-primary { background: var(--gradient-primary); }
  .shadow-card { box-shadow: var(--shadow-card); }
  .shadow-column { box-shadow: var(--shadow-column); }
  .shadow-modal { box-shadow: var(--shadow-modal); }
  .shadow-navbar { box-shadow: var(--shadow-navbar); }
  .shadow-glow-primary { box-shadow: var(--shadow-glow-primary); }
  .gradient-col-mad    { background: var(--gradient-mad); }
  .gradient-col-sad    { background: var(--gradient-sad); }
  .gradient-col-glad   { background: var(--gradient-glad); }
  .gradient-col-action { background: var(--gradient-action); }
}

.bg-dot-pattern {
  background-image: radial-gradient(circle, hsl(245 72% 59% / 0.07) 1px, transparent 1px);
  background-size: 24px 24px;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
.animate-float { animation: float 6s ease-in-out infinite; }

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.animate-shimmer {
  background: linear-gradient(90deg, hsl(225 15% 94%) 25%, hsl(225 15% 88%) 50%, hsl(225 15% 94%) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}

.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: hsl(225 15% 85%); border-radius: 100px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: hsl(225 15% 75%); }
```

**Step 2: Create `client/src/lib/utils.js`**

```js
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
```

**Step 3: Create `client/src/lib/retro.js`**

```js
export const COLUMN_CONFIG = {
  mad: {
    label: 'Mad',
    emoji: '😤',
    colorClass: 'text-col-mad',
    gradientClass: 'gradient-col-mad',
    badgeClass: 'bg-rose-100 text-rose-600',
    dotColor: 'hsl(350, 89%, 60%)',
  },
  sad: {
    label: 'Sad',
    emoji: '😢',
    colorClass: 'text-col-sad',
    gradientClass: 'gradient-col-sad',
    badgeClass: 'bg-sky-100 text-sky-600',
    dotColor: 'hsl(199, 89%, 48%)',
  },
  glad: {
    label: 'Glad',
    emoji: '😊',
    colorClass: 'text-col-glad',
    gradientClass: 'gradient-col-glad',
    badgeClass: 'bg-emerald-100 text-emerald-600',
    dotColor: 'hsl(152, 76%, 44%)',
  },
  action: {
    label: 'Action Items',
    emoji: '✅',
    colorClass: 'text-col-action',
    gradientClass: 'gradient-col-action',
    badgeClass: 'bg-violet-100 text-violet-600',
    dotColor: 'hsl(263, 70%, 50%)',
  },
};

const PARTICIPANT_COLORS = [
  'hsl(245, 72%, 59%)',
  'hsl(152, 76%, 44%)',
  'hsl(350, 89%, 60%)',
  'hsl(199, 89%, 48%)',
  'hsl(30, 90%, 55%)',
  'hsl(263, 70%, 50%)',
];

export function getParticipantColor(index) {
  return PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length];
}
```

**Step 4: Run all client tests to confirm design system change doesn't break anything yet**

```bash
cd /Users/anishtim/workspace/client && npx vitest run 2>&1 | tail -10
```

Expected: some tests may fail due to CSS class changes — that's expected and will be fixed in upcoming tasks.

**Step 5: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/index.css client/src/lib/utils.js client/src/lib/retro.js
git -C /Users/anishtim/workspace commit -m "feat: add Tailwind design system, CSS tokens, and COLUMN_CONFIG"
```

---

### Task 3: Rewrite Home.jsx

**Files:**
- Modify: `client/src/pages/Home.jsx`
- Test: `client/src/pages/Home.test.jsx` (placeholder text changes — update test first)

**Context:** The existing Home test queries by `getByPlaceholderText(/retro title/i)`. The new Home keeps the same placeholder `"Retro title (optional)"` so both tests in Home.test.jsx pass without modification. All API logic is preserved.

---

**Step 1: Verify existing Home tests pass before rewrite**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/pages/Home.test.jsx 2>&1 | tail -8
```

Expected: 3 tests pass (baseline).

**Step 2: Rewrite `client/src/pages/Home.jsx`**

```jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const body = title.trim() ? { title: title.trim() } : {};
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const session = await res.json();
      navigate(`/board/${session.id}`);
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(135deg, hsl(350 89% 60% / 0.04) 0%, hsl(245 72% 59% / 0.06) 35%, hsl(199 89% 48% / 0.04) 65%, hsl(152 76% 44% / 0.04) 100%)' }}
      />
      <div className="absolute inset-0 bg-dot-pattern opacity-30" />

      <div className="relative z-10 w-full max-w-md px-4 animate-fade-in">
        <div className="rounded-2xl border border-border/60 bg-card/80 p-10 shadow-column backdrop-blur-xl">
          <div className="mb-6 flex justify-center gap-3 text-2xl animate-float">
            <span>😤</span><span>😢</span><span>😊</span><span>✅</span>
          </div>
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-black tracking-tight text-foreground">Retro Board</h1>
            <p className="mt-3 text-sm font-medium tracking-widest uppercase text-muted-foreground">
              Mad · Sad · Glad · Action Items
            </p>
          </div>
          <form onSubmit={handleCreate} className="space-y-3">
            <input
              type="text"
              placeholder="Retro title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-input/80 bg-background/60 px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/30 transition-all backdrop-blur-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="group w-full rounded-xl gradient-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground press-scale shadow-glow-primary hover:shadow-[0_0_40px_-5px_hsl(245_72%_59%_/_0.5)] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating…' : (
                <>Start a Retro <span className="ml-1 inline-block transition-transform group-hover:translate-x-1">→</span></>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
```

**Step 3: Run Home tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/pages/Home.test.jsx 2>&1 | tail -8
```

Expected: 3/3 pass.

**Step 4: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/pages/Home.jsx
git -C /Users/anishtim/workspace commit -m "feat: rewrite Home page with Lovable Tailwind design"
```

---

### Task 4: Rewrite JoinModal.jsx and update Board test

**Files:**
- Modify: `client/src/components/JoinModal.jsx`
- Modify: `client/src/pages/Board.test.jsx` (heading text changes — update test first)
- Test: `client/src/components/JoinModal.test.jsx`

**Context:** The Board test at line 69 checks for `getByText(/join the retro/i)`. The new JoinModal uses "What's your name?" as its heading instead. Update the Board test BEFORE rewriting the component.

---

**Step 1: Update the failing assertion in `client/src/pages/Board.test.jsx`**

Find this line:
```js
expect(screen.getByText(/join the retro/i)).toBeInTheDocument();
```

Replace with:
```js
expect(screen.getByText(/what.s your name/i)).toBeInTheDocument();
```

**Step 2: Run Board tests to confirm the test now fails (expected)**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/pages/Board.test.jsx 2>&1 | tail -10
```

Expected: 1 failure — `"What's your name?"` not in DOM yet (JoinModal not rewritten).

**Step 3: Rewrite `client/src/components/JoinModal.jsx`**

```jsx
import { useState } from 'react';

export default function JoinModal({ onJoin }) {
  const [name, setName] = useState('');

  function handleJoin() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onJoin(trimmed);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/10 backdrop-blur-md" />
      <div className="relative z-10 w-full max-w-sm mx-4 animate-scale-in">
        <div className="relative rounded-2xl border border-border/50 bg-card/90 p-8 shadow-modal backdrop-blur-xl">
          <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <div className="mb-2 text-center text-3xl">👋</div>
          <h2 className="mb-6 text-center text-xl font-bold text-foreground">
            What's your name?
          </h2>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            placeholder="Enter your name…"
            autoFocus
            className="mb-4 w-full rounded-xl border border-input/80 bg-background/60 px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/30 transition-all backdrop-blur-sm"
          />
          <button
            onClick={handleJoin}
            disabled={!name.trim()}
            className="group w-full rounded-xl gradient-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground press-scale shadow-glow-primary transition-all duration-300 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
          >
            Join
            <span className="ml-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Step 4: Run JoinModal and Board tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/JoinModal.test.jsx src/pages/Board.test.jsx 2>&1 | tail -10
```

Expected: all pass.

**Step 5: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/components/JoinModal.jsx client/src/pages/Board.test.jsx
git -C /Users/anishtim/workspace commit -m "feat: rewrite JoinModal with Lovable design, update Board test"
```

---

### Task 5: Rewrite ParticipantsBar.jsx

**Files:**
- Modify: `client/src/components/ParticipantsBar.jsx`
- Test: `client/src/components/ParticipantsBar.test.jsx`

**Context:** ParticipantsBar receives `participants` as a string array from the socket. The new design uses `getParticipantColor(index)` for the colored dot per participant. Prop interface is unchanged.

---

**Step 1: Run ParticipantsBar tests to confirm baseline**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/ParticipantsBar.test.jsx 2>&1 | tail -8
```

Expected: 2/2 pass.

**Step 2: Rewrite `client/src/components/ParticipantsBar.jsx`**

```jsx
import { getParticipantColor } from '../lib/retro';

export default function ParticipantsBar({ participants }) {
  if (participants.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {participants.map((name, i) => (
        <div
          key={name}
          className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card/80 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm transition-all duration-200 hover:shadow-card"
        >
          <span
            className="inline-block h-2 w-2 rounded-full ring-2 ring-offset-1 ring-offset-card"
            style={{
              backgroundColor: getParticipantColor(i),
              boxShadow: `0 0 6px ${getParticipantColor(i)}40`,
            }}
          />
          {name}
        </div>
      ))}
    </div>
  );
}
```

**Step 3: Run ParticipantsBar tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/ParticipantsBar.test.jsx 2>&1 | tail -8
```

Expected: 2/2 pass.

**Step 4: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/components/ParticipantsBar.jsx
git -C /Users/anishtim/workspace commit -m "feat: rewrite ParticipantsBar with Lovable design and colored dots"
```

---

### Task 6: Rewrite Card.jsx and update Card test

**Files:**
- Modify: `client/src/components/Card.jsx`
- Modify: `client/src/components/Card.test.jsx` (owner-tag class no longer exists — update test first)

**Context:** The existing Card test at line 28 asserts `toHaveClass('owner-tag')`. The new Card renders the owner inside a badge using Tailwind classes (no `owner-tag` class). Update the test before rewriting.

---

**Step 1: Update `client/src/components/Card.test.jsx` — change owner assertion**

Find this line:
```js
expect(screen.getByText('Bob')).toHaveClass('owner-tag');
```

Replace with:
```js
expect(screen.getByText('Bob')).toBeInTheDocument();
```

**Step 2: Run Card tests to confirm test now fails (expected)**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/Card.test.jsx 2>&1 | tail -10
```

Expected: 1 failure — 'Bob' not in DOM yet (Card not rewritten).

**Step 3: Rewrite `client/src/components/Card.jsx`**

```jsx
import { COLUMN_CONFIG } from '../lib/retro';

export default function Card({ card, isOwn, onDelete }) {
  return (
    <div className="group rounded-xl border border-border/50 bg-card p-4 hover-lift transition-all duration-300">
      <p className="text-[13px] leading-relaxed text-foreground/90">{card.content}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
          {card.author}
        </span>
        <div className="flex items-center gap-2">
          {card.owner && (
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${COLUMN_CONFIG.action.badgeClass}`}>
              {card.owner}
            </span>
          )}
          {isOwn && (
            <button
              onClick={onDelete}
              className="rounded-md px-2 py-0.5 text-[10px] font-medium text-destructive opacity-0 transition-all duration-200 group-hover:opacity-100 hover:bg-destructive/10 press-scale"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

**Step 4: Run all Card tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/Card.test.jsx 2>&1 | tail -8
```

Expected: 4/4 pass.

**Step 5: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/components/Card.jsx client/src/components/Card.test.jsx
git -C /Users/anishtim/workspace commit -m "feat: rewrite Card with Lovable hover-lift design, update owner test"
```

---

### Task 7: Rewrite Column.jsx

**Files:**
- Modify: `client/src/components/Column.jsx`
- Test: `client/src/components/Column.test.jsx`

**Context:** Column uses `COLUMN_CONFIG[name]` for per-column colors. Prop interface is unchanged: `{ name, cards, currentUser, onAddCard, onDeleteCard }`. `onAddCard(content, owner)` still called with two args. The add-form button text changes from "Add" to "Add" (same) — tests should pass without modification.

---

**Step 1: Run Column tests to confirm baseline**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/Column.test.jsx 2>&1 | tail -8
```

Expected: 6/6 pass.

**Step 2: Rewrite `client/src/components/Column.jsx`**

```jsx
import { useState } from 'react';
import Card from './Card';
import { COLUMN_CONFIG } from '../lib/retro';

export default function Column({ name, cards, currentUser, onAddCard, onDeleteCard }) {
  const config = COLUMN_CONFIG[name];
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const [owner, setOwner] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddCard(trimmed, owner.trim());
    setText('');
    setOwner('');
    setAdding(false);
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border/50 bg-card shadow-column overflow-hidden animate-fade-in">
      {/* Header */}
      <div className={`relative flex items-center justify-between px-4 py-3.5 ${config.gradientClass}`}>
        <div
          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
          style={{ backgroundColor: config.dotColor }}
        />
        <div className="flex items-center gap-2.5 pl-2">
          <span className="text-xl">{config.emoji}</span>
          <h3 className={`text-sm font-bold ${config.colorClass}`}>{config.label}</h3>
        </div>
        <span
          className="flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold"
          style={{ backgroundColor: `${config.dotColor}18`, color: config.dotColor }}
        >
          {cards.length}
        </span>
      </div>

      {/* Cards */}
      <div
        className="flex-1 space-y-2.5 overflow-y-auto p-3 custom-scrollbar"
        style={{ maxHeight: 'calc(100vh - 240px)' }}
      >
        {cards.length === 0 && !adding && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="mb-3 text-4xl opacity-40">{config.emoji}</span>
            <p className="text-xs text-muted-foreground/70">Nothing here yet</p>
            <p className="text-xs text-muted-foreground/50">Add the first card!</p>
          </div>
        )}
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            isOwn={card.author === currentUser}
            onDelete={() => onDeleteCard(card.id)}
          />
        ))}
      </div>

      {/* Add card */}
      <div className="border-t border-border/40 p-3">
        {adding ? (
          <form className="animate-scale-in space-y-2.5" onSubmit={handleSubmit}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's on your mind?"
              autoFocus
              rows={3}
              className="w-full resize-none rounded-xl border border-input/70 bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all"
            />
            {name === 'action' && (
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Owner (optional)"
                className="w-full rounded-xl border border-input/70 bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition-all"
              />
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!text.trim()}
                className="flex-1 rounded-xl gradient-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground press-scale hover:opacity-90 transition-all disabled:opacity-40"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => { setText(''); setOwner(''); setAdding(false); }}
                className="rounded-xl border border-border/60 px-3 py-2.5 text-xs font-medium text-muted-foreground hover:bg-accent transition-all press-scale"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="group w-full rounded-xl border border-dashed border-border/60 py-2.5 text-xs font-medium text-muted-foreground transition-all duration-300 hover:border-primary/40 hover:text-primary hover:bg-primary/5 press-scale"
          >
            <span className="mr-1 inline-block transition-transform duration-300 group-hover:scale-110">+</span>
            Add card
          </button>
        )}
      </div>
    </div>
  );
}
```

**Step 3: Run all Column tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/Column.test.jsx 2>&1 | tail -8
```

Expected: 6/6 pass.

**Step 4: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/components/Column.jsx
git -C /Users/anishtim/workspace commit -m "feat: rewrite Column with Lovable gradient headers and card layout"
```

---

### Task 8: Rewrite Board.jsx and run full test suite

**Files:**
- Modify: `client/src/pages/Board.jsx`
- Test: `client/src/pages/Board.test.jsx`

**Context:** Board keeps ALL socket logic intact. Only the JSX structure and class names change. The session title moves into the sticky navbar. Loading and not-found states become centered full-screen messages (same text, just styled differently).

---

**Step 1: Run Board tests to confirm baseline (minus the already-fixed modal test)**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/pages/Board.test.jsx 2>&1 | tail -8
```

Expected: 5/5 pass (modal test was fixed in Task 4).

**Step 2: Rewrite `client/src/pages/Board.jsx`**

```jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import socket from '../socket';
import JoinModal from '../components/JoinModal';
import Column from '../components/Column';
import ParticipantsBar from '../components/ParticipantsBar';

const COLUMNS = ['mad', 'sad', 'glad', 'action'];

export default function Board() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [cards, setCards] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState(() => sessionStorage.getItem('retro_name') || '');
  const [showModal, setShowModal] = useState(!sessionStorage.getItem('retro_name'));

  useEffect(() => {
    fetch(`/api/sessions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setNotFound(true); return; }
        setSession(data.session);
        setCards(data.cards);
      });
  }, [id]);

  useEffect(() => {
    if (!name) return;
    socket.emit('join_room', { sessionId: id, name });
    const onCardAdded = (card) => setCards((prev) => [...prev, card]);
    const onCardDeleted = ({ cardId }) => setCards((prev) => prev.filter((c) => c.id !== cardId));
    const onParticipantsUpdated = (list) => setParticipants(list);
    socket.on('card_added', onCardAdded);
    socket.on('card_deleted', onCardDeleted);
    socket.on('participants_updated', onParticipantsUpdated);
    return () => {
      socket.off('card_added', onCardAdded);
      socket.off('card_deleted', onCardDeleted);
      socket.off('participants_updated', onParticipantsUpdated);
    };
  }, [id, name]);

  function handleJoin(enteredName) {
    sessionStorage.setItem('retro_name', enteredName);
    setName(enteredName);
    setShowModal(false);
  }

  function handleAddCard(column, content, owner) {
    socket.emit('card_add', { sessionId: id, column, content, author: name, owner: owner || undefined });
  }

  function handleDeleteCard(cardId) {
    socket.emit('card_delete', { cardId, sessionId: id });
  }

  if (notFound) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Retro not found.</p>
    </div>
  );

  if (!session) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Loading…</p>
    </div>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* Background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, hsl(350 89% 60% / 0.04) 0%, hsl(245 72% 59% / 0.05) 35%, hsl(199 89% 48% / 0.04) 65%, hsl(152 76% 44% / 0.04) 100%)' }}
      />
      <div className="fixed inset-0 bg-dot-pattern opacity-20 pointer-events-none" />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border/40 bg-card/70 shadow-navbar backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-sm">📋</div>
            <span className="text-base font-bold text-foreground tracking-tight">{session.title}</span>
          </div>
          <ParticipantsBar participants={participants} />
        </div>
      </header>

      {/* Board columns */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => (
            <Column
              key={col}
              name={col}
              cards={cards.filter((c) => c.column === col)}
              currentUser={name}
              onAddCard={(content, owner) => handleAddCard(col, content, owner)}
              onDeleteCard={handleDeleteCard}
            />
          ))}
        </div>
      </main>

      {showModal && <JoinModal onJoin={handleJoin} />}
    </div>
  );
}
```

**Step 3: Run all client tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run 2>&1 | tail -10
```

Expected: 23/23 pass across 6 test files.

**Step 4: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/pages/Board.jsx
git -C /Users/anishtim/workspace commit -m "feat: rewrite Board page with Lovable navbar and grid layout"
```
