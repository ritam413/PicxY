# SKILL: React CSR → Next.js SSR/RSC Refactor

## Purpose
Refactor React CSR components into Next.js-compatible components (RSC, SSR, or hybrid).
When given this skill, ask the user for the component they want to refactor before doing anything.

---

## Step 0 — Intake
Ask the user:
1. Paste the component to refactor
2. What is the component's job? (gallery, form, dashboard, etc.)
3. Any existing types/hooks/stores they want to keep?
4. Next.js version? (App Router = 13+, Pages Router = older)

Do NOT start refactoring until all 4 are answered.

---

## Step 1 — Classify Each Piece

Before writing any code, audit the component and label every piece:

| Piece | CSR-only? | Can move to Server? |
|---|---|---|
| `useState` | ✅ yes | ❌ no |
| `useEffect` | ✅ yes | ❌ no |
| `useRef` | ✅ yes | ❌ no |
| `useCallback` / `useMemo` | ✅ yes | ❌ no |
| `gsap` / animation libs | ✅ yes | ❌ no |
| `IntersectionObserver` | ✅ yes | ❌ no |
| data fetch (async) | ❌ no | ✅ yes — Server Component |
| static constants / config | ❌ no | ✅ yes |
| third-party providers | ✅ yes | ❌ no |

Anything with browser APIs or hooks → `'use client'`
Anything that is just data fetching or static markup → Server Component (no directive)

---

## Step 2 — Split Architecture

Split into at minimum two files:
    PageOrSection.tsx         ← Server Component (no directive)
        └── ClientGrid.tsx      ← 'use client' (all interactivity lives here)

Server Component responsibilities:
- fetch data (async/await directly, no useEffect)
- pass data as props to the client component
- render static shell / layout

Client Component responsibilities:
- all useState, useEffect, useRef, useCallback
- all animations (gsap, framer, react-spring)
- all browser APIs (IntersectionObserver, localStorage, etc.)
- receive data as props, never fetch independently

---

## Step 3 — Data Fetching Pattern

## Step 3b — Data Fetching via TanStack Query + Hook Pattern

### Why TanStack Query over plain fetch + useEffect
- Built-in caching — same data across components without prop drilling
- `staleTime` controls when to re-fetch vs serve from cache
- `gcTime` (formerly cacheTime) controls how long unused data stays in memory
- `persistQueryClient` + `localStoragePersister` gives free localStorage persistence
- Eliminates the useEffect/fetch/useState triad entirely

---

### Install

```bash
npm install @tanstack/react-query @tanstack/react-query-persist-client @tanstack/query-sync-storage-persister
```

---

### Setup — QueryClient with localStorage persistence
### Place this in your root layout or _app.tsx

```tsx
// lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // 5 min — don't refetch if data is fresh
      gcTime:    1000 * 60 * 10,  // 10 min — keep unused data in memory
    },
  },
});

// Only runs on client — localStorage is not available on server
if (typeof window !== 'undefined') {
  const persister = createSyncStoragePersister({
    storage: window.localStorage,
    key: 'APP_QUERY_CACHE', // the localStorage key that holds all cached queries
  });

  persistQueryClient({
    queryClient,
    persister,
    maxAge: 1000 * 60 * 60 * 24, // persist for 24 hours max
  });
}
```

```tsx
// app/layout.tsx (App Router) or pages/_app.tsx (Pages Router)
'use client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </body>
    </html>
  );
}
```

---

### The fetch function — plain async, lives outside the hook

```ts
// features/Media/api/fetchMedia.ts
import { Asset } from '@/features/AssetCard/types/Asset.types';

// Plain async function — no React, no hooks, just a fetch.
// TanStack Query calls this; it handles caching/retries around it.
export async function fetchMedia(): Promise<Asset[]> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/image/Images`,
    {
      method: 'GET',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    }
  );

  if (!res.ok) throw new Error(`Failed to fetch media: ${res.status}`);

  return res.json();
}
```

---

### The hook — one place, consumed everywhere

```ts
// features/Media/hooks/useMedia.ts
import { useQuery } from '@tanstack/react-query';
import { fetchMedia } from '../api/fetchMedia';
import { Asset } from '@/features/AssetCard/types/Asset.types';

// Query key as a const — prevents typo mismatches across components.
// Any component that uses this key shares the same cache entry.
export const MEDIA_QUERY_KEY = ['media'] as const;

export function useMedia() {
  return useQuery<Asset[], Error>({
    queryKey: MEDIA_QUERY_KEY,
    queryFn:  fetchMedia,

    staleTime: 1000 * 60 * 5, // serve from cache for 5 min before re-fetching
    // No gcTime override here — inherits from QueryClient default (10 min)

    // On first load, TanStack will hydrate from localStorage automatically
    // via the persister set up in queryClient.ts — no extra code needed here.
  });
}
```

---

### Consuming in the component — no fetch logic, just the hook

```tsx
// ✅ replaces your useState([]) + useEffect fetch entirely
const { data: allAssets = [], isLoading, isError } = useMedia();

// isLoading  → true on first load when cache is empty
// isError    → fetch threw, show error UI
// data       → Asset[] from cache or fresh fetch, always typed
```

---

### Error state — add to UX checklist alongside empty state

```tsx
{isLoading ? (
  <SkeletonGrid ITEMS_PER_PAGE={NEXT_PUBLIC_ITEMS_IN_PAGE} />
) : isError ? (
  // Never silently fail — tell the user and give them an action
  <div className="text-center py-20">
    <p className="text-zinc-500 text-sm">Failed to load assets.</p>
    <button
      onClick={() => queryClient.invalidateQueries({ queryKey: MEDIA_QUERY_KEY })}
      className="mt-4 text-yellow-400 text-sm underline"
    >
      Try again
    </button>
  </div>
) : displayAssets.length === 0 ? (
  <p className="text-center text-zinc-500 py-20 text-sm">
    No {filter === 'all' ? 'assets' : `${filter}s`} found.
  </p>
) : (
  <> {/* grid */} </>
)}
```

---

### What lives where — updated split

| Concern | File | Why |
|---|---|---|
| QueryClient + persister setup | `lib/queryClient.ts` | One instance, shared app-wide |
| Provider wrapper | `app/layout.tsx` | Must wrap everything |
| Raw fetch function | `features/Media/api/fetchMedia.ts` | Testable in isolation, no React dep |
| Query hook | `features/Media/hooks/useMedia.ts` | Single cache key, reusable |
| Filter + pagination + animation | `ImageVideoGridSelection.tsx` | Client Component, uses hook |

---

### localStorage notes
- Data is keyed by `queryKey` — `['media']` maps to its own cache slot
- On page reload, TanStack reads from localStorage before firing a network request
- If `staleTime` has not expired, it serves the cached data and skips the fetch entirely
- If `staleTime` has expired, it serves stale data immediately (no loading flash)
  then re-fetches in the background and updates when done
- To bust the cache manually: `queryClient.invalidateQueries({ queryKey: MEDIA_QUERY_KEY })`
- To clear localStorage entirely: `queryClient.clear()`
Never put `useEffect` + `fetch` in a Server Component.
Never put `async` directly on a Client Component.

---

## Step 4 — Environment Variables

| Context | Syntax |
|---|---|
| Server Component / API route | `process.env.MY_VAR` |
| Client Component | `process.env.NEXT_PUBLIC_MY_VAR` (must have NEXT_PUBLIC_ prefix) |

```tsx
// ✅ correct for client
const ITEMS_PER_PAGE = Number(process.env.NEXT_PUBLIC_ITEMS_IN_PAGE || 15);

// ❌ wrong — non-public env vars are undefined on the client
const ITEMS_PER_PAGE = Number(process.env.ITEMS_IN_PAGE || 15);
```

---

## Step 5 — TypeScript Checklist

Run these checks on every refactor. These are the exact errors encountered in past refactors:

### 5a. Refs must be typed
```tsx
// ❌ infers Ref<null> — IntersectionObserver.observe() rejects it
const sentinelRef = useRef(null)

// ✅
const sentinelRef = useRef<HTMLDivElement | null>(null)
const gridRef     = useRef<HTMLDivElement | null>(null)
```

### 5b. IntersectionObserver callback destructuring
```tsx
// ❌ `entries` is the full IntersectionObserverEntry[] array
//    entries.isIntersecting is undefined
const observer = new IntersectionObserver(([entries]) => {
  if (entries.isIntersecting) ...
})

// ✅ destructure the first element as `entry` (singular)
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) ...
})
```

### 5c. Never use `any` — use your actual type
```tsx
// ❌
allAssets.filter((a: any) => a.type === filter)

// ✅
allAssets.filter((a: Asset) => a.type === filter)
```

### 5d. Remove unused imports — TS strict mode warns
```tsx
// ❌ imported but never used
import { Button } from '@/components/ui/button';
import useUserStore from '../Store/useUserStore';
```

### 5e. Constants used in JSX must be defined in scope
```tsx
// ❌ FILTERS used in .map() but never declared → TS2552
{FILTERS.map(...)}

// ✅ declare above the component
const FILTERS: { value: string; label: string }[] = [
  { value: 'all',    label: 'All'     },
  { value: 'image',  label: 'Images'  },
  { value: 'design', label: 'Designs' },
  { value: 'video',  label: 'Videos'  },
];
```

---

## Step 6 — Ternary Logic Checklist

Conditional rendering must map condition → outcome correctly.
This is the exact inversion bug encountered:

```tsx
// ❌ INVERTED — !(length > 0) means "empty → show grid", "has items → show empty message"
} : !(displayAssets.length > 0) ? (
  <> {/* grid */} </>
) : (
  <p>No assets found</p>
)

// ✅ CORRECT — read as plain English: "if empty, show message; else show grid"
} : displayAssets.length === 0 ? (
  <p>No {filter === 'all' ? 'assets' : `${filter}s`} found.</p>
) : (
  <> {/* grid */} </>
)
```

Rule: the condition should be exactly what you are checking for, never its double-negation.

---

## Step 7 — ShadCN + Tailwind Specifics

### Don't mix DaisyUI and ShadCN classes on the same element
```tsx
// ❌ `btn` is DaisyUI — conflicts with ShadCN's reset on padding/border
className="btn px-5 py-2 ..."

// ✅ use explicit Tailwind only
className="px-5 py-2 rounded-lg ..."
```

### ToggleGroup controlled value pattern
```tsx
<ToggleGroup
  type="single"
  value={filter}               // controlled by useState
  onValueChange={(val) => {
    if (val) setFilter(val);   // guard: ToggleGroup fires "" on deselect
  }}
>
```
The `if (val)` guard prevents `filter` becoming an empty string when the user
clicks the already-active item.

### data-[state] styling for ToggleGroupItem
```tsx
className={`
  data-[state=off]:border-yellow-500
  data-[state=off]:text-yellow-300
  data-[state=on]:bg-gradient-to-r
  data-[state=on]:from-yellow-400
  data-[state=on]:to-yellow-600
  data-[state=on]:text-black
`}
```

---

## Step 8 — UX Checklist (apply to every refactor)

- [ ] Empty state: if filtered list is empty, show a message — never a blank screen
- [ ] Dynamic empty label: `No images found` not just `No results`
- [ ] Loading state: show Skeleton that mirrors the real layout shape
- [ ] Skeleton count matches ITEMS_PER_PAGE so layout doesn't jump
- [ ] End of list message: `— All assets loaded —` when hasMore is false
- [ ] Sentinel div is `aria-hidden="true"` and `h-1 w-full` (invisible, zero height)

---

## Step 9 — GSAP in Next.js

- Always import from `'gsap'` — no SSR shim needed for client components
- Target new cards only using `prevCountRef` bookmark pattern:

```tsx
// snapshot BEFORE state update
prevCountRef.current = displayAssets.length;
// ... setState to append new cards ...

// in useEffect after displayAssets changes:
const allCards = gridRef.current.querySelectorAll('.asset-card-wrapper');
const newCards  = Array.from(allCards).slice(prevCountRef.current);
gsap.set(newCards, { opacity: 0, y: 24 });
gsap.to(newCards,  { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' });
```

- Set `style={{ opacity: 0 }}` on card wrapper in JSX to prevent 1-frame flash
  before GSAP runs.

---

## Step 10 — IntersectionObserver Infinite Scroll Pattern

Prefer this over `react-infinite-scroll-component`:
- Zero dependency
- No scroll listener → no jank  
- Works with CSS columns masonry without scroll container conflicts
- `rootMargin: '200px'` pre-fires load before user hits bottom

```tsx
useEffect(() => {
  if (!sentinelRef.current) return;
  const observer = new IntersectionObserver(
    ([entry]) => { if (entry.isIntersecting) loadMore(); },
    { rootMargin: '200px' }
  );
  observer.observe(sentinelRef.current);
  return () => observer.disconnect(); // cleanup on every re-render
}, [loadMore, hasMore]);
```

Sentinel placement:
```tsx
{hasMore ? (
  <div ref={sentinelRef} className="h-1 w-full" aria-hidden="true" />
) : (
  <p>— All assets loaded —</p>
)}
```

---

## Output Format

Always deliver in this order:
1. Architecture diagram (which files, which is server vs client)
2. Server Component file (if applicable)
3. Client Component file
4. TypeScript errors found + fixes (labelled)
5. UX additions made (labelled)
6. Install commands for any new deps (shadcn add, npm install)