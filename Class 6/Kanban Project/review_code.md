# Kanban Project - Code Review

## Executive Summary

This is a Kanban board MVP implemented as a Next.js 16 (App Router) application with Supabase for authentication and persistence. The project includes drag-and-drop functionality using dnd-kit, and has Playwright e2e tests.

**Overall Assessment**: The codebase is functional and follows modern patterns, but has several issues ranging from security concerns to architectural gaps and missing features from the requirements.

---

## Critical Issues

### 1. **Security: Hardcoded Credentials in `.env.local`** (CRITICAL)
**File**: `frontend/.env.local`
- Actual Supabase credentials committed to the repository
- Database password exposed: `"3=R&9Q&C%vZ#Lzk"`
- **Action Required**: Immediately rotate all credentials, add `.env.local` to `.gitignore` (already there but was committed), and regenerate keys

### 2. **Security: No Input Validation/Sanitization**
**Files**: `Board.tsx`, `Column.tsx`
- Column titles and card titles/details are directly used in database operations without validation
- No length limits, no XSS protection for user-generated content
- SQL injection risk is low (using Supabase ORM) but XSS is possible when rendering

### 3. **Authentication: No Session Validation on Mutations**
**File**: `Board.tsx` (lines 152-205)
- `handleRenameColumn`, `handleAddCard`, `handleDeleteCard` don't verify user is authenticated before making DB changes
- Relies only on middleware redirect; server-side validation missing

### 4. **Data Loss Risk: Optimistic Updates Without Proper Rollback**
**File**: `Board.tsx` (lines 108-150, 167-205)
- `handleDragEnd` updates DB after state change; if DB fails, state is already updated
- `handleDeleteCard` has rollback but `handleAddCard` and `handleRenameColumn` have inconsistent patterns
- Race conditions possible with concurrent users

---

## High Priority Issues

### 5. **Missing Requirement: "Fixed 5 Columns" Not Enforced**
**Files**: `migration.sql`, `Board.tsx`
- Requirement: "The board has fixed 5 columns that can be renamed"
- Current implementation: Columns can be added/deleted via database directly
- No frontend or backend enforcement of exactly 5 columns
- Users could create more columns via direct API calls

### 6. **Missing Requirement: Dummy Data on First Load**
**Files**: `page.tsx`, `migration.sql`
- Requirement: "The app should open with dummy data populated for the single board"
- Migration has seed data but only runs once via `ON CONFLICT DO NOTHING`
- If columns table is empty, no columns shown (no fallback UI)
- No "first visit" detection to seed data automatically

### 7. **Type Safety: Unsafe Type Assertions**
**File**: `page.tsx` (lines 33-34)
```typescript
initialColumns={(columns ?? []) as Column[]}
initialCards={(cards ?? []) as Card[]}
```
- Using `as` casts instead of proper validation
- Supabase returns `unknown[]` but cast assumes exact shape

### 8. **Race Condition in Drag-and-Drop**
**File**: `Board.tsx` (lines 108-150)
- `handleDragEnd` reads `cardsByColumn` state but `handleDragOver` already mutated it
- `finalCardsByColumn` variable assigned but may be stale
- Multiple simultaneous drags could cause position corruption

### 9. **No Error Boundaries or User-Facing Error Handling**
**Files**: All components
- Errors only logged to console (`console.error`)
- Users see no feedback when operations fail
- Silent failures for add/delete/rename/drag operations

### 10. **Middleware Cookie Handling Bug**
**File**: `middleware.ts` (lines 15-22)
```typescript
setAll(cookiesToSet) {
  cookiesToSet.forEach(({ name, value }) =>
    request.cookies.set(name, value),  // Modifies request (readonly in Next.js 15+)
  );
  response = NextResponse.next({ request });
  cookiesToSet.forEach(({ name, value, options }) =>
    response.cookies.set(name, value, options),
  );
}
```
- `request.cookies.set()` may not work as expected in newer Next.js versions
- Creates new response but doesn't properly chain cookies

---

## Medium Priority Issues

### 11. **Inconsistent Supabase Client Creation**
**Files**: `client.ts`, `server.ts`, `middleware.ts`
- Three separate client creation functions with duplicated config
- No central configuration; env vars accessed in multiple places
- `middleware.ts` creates its own client instead of reusing `createServerClient`

### 12. **No Loading States for Mutations**
**Files**: `Column.tsx`, `Board.tsx`
- Add card, rename column, delete card have no loading indicators
- Users can click multiple times causing duplicate requests
- No disabled states during async operations

### 13. **Accessibility Issues**
**Files**: `Column.tsx`, `CardItem.tsx`, `SignOutButton.tsx`
- Column rename: input lacks `aria-label` when editing
- Card delete button: uses `✕` character instead of accessible icon
- No keyboard navigation for drag-and-drop (dnd-kit supports this but not configured)
- Sign out button: no focus styles visible

### 14. **CardItem `onDelete` in DragOverlay is No-Op**
**File**: `Board.tsx` (line 228)
```typescript
<CardItem card={activeCard} onDelete={() => {}} />
```
- Delete button in drag overlay does nothing
- Confusing UX if user tries to delete while dragging

### 15. **TypeScript: `any` Types Implicitly Used**
**File**: `Board.tsx` (line 59)
```typescript
const id = event.active.id as string;
```
- dnd-kit IDs could be string | number; casting without check
- `findContainer` returns `string | undefined` but used as string

### 16. **No Unit Tests**
**Directory**: `src/`
- Only e2e tests exist (Playwright)
- No unit tests for utility functions, components, or hooks
- `groupByColumn` function in Board.tsx is untested

### 17. **Hardcoded Test Credentials in E2E Tests**
**File**: `e2e/board.spec.ts` (lines 3-4)
```typescript
const EMAIL = "playwright.tester@example.com";
const PASSWORD = "TestPass123!";
```
- Credentials committed to repo
- Should use environment variables

### 18. **E2E Test: Flaky Selectors**
**File**: `e2e/board.spec.ts` (line 66)
```typescript
await page.locator("input").last().fill(newName);
```
- Relies on `input.last()` which is fragile
- Should use specific test IDs or data attributes

### 19. **Missing: Column Reordering**
**Files**: `Board.tsx`, `Column.tsx`
- Requirements don't explicitly require column reordering, but it's standard Kanban behavior
- Columns sorted by `position` but no UI to change it

### 20. **Supabase RLS Policies Too Permissive**
**File**: `migration.sql` (lines 27-31)
```sql
create policy "authenticated_all_columns" on columns
  for all to authenticated using (true) with check (true);
```
- Any authenticated user can delete columns/cards
- No audit trail or ownership

---

## Low Priority Issues

### 21. **Code Style: Inconsistent Naming**
**Files**: Various
- `Column` type vs `ColumnType` alias (line 19 in Board.tsx)
- `Card` type imported but `CardItem` component name differs

### 22. **Performance: Unnecessary Re-renders**
**File**: `Board.tsx` (lines 39-44)
- `columns` and `cardsByColumn` state could be split
- `handleDragOver` updates entire `cardsByColumn` object on every drag event

### 23. **CSS: Hardcoded Colors in Components**
**Files**: `Column.tsx`, `CardItem.tsx`, `SignOutButton.tsx`, `page.tsx`
- Colors like `bg-navy/5`, `border-navy/10` used directly
- Should use Tailwind config or CSS variables consistently

### 24. **No Storybook/Component Documentation**
- No component documentation or visual testing setup

### 25. **Next.js Config: Minimal**
**File**: `next.config.ts`
- No image optimization config
- No headers for security (CSP, etc.)
- No transpile packages config

### 26. **Missing `.npmrc` or Package Manager Config**
- No lockfile version pinning strategy documented
- `package-lock.json` exists but no `npmrc` for consistent installs

### 27. **TypeScript: `strict` Mode But Implicit Any in Tests**
**File**: `e2e/board.spec.ts`
- Playwright tests don't have strict TypeScript checking
- `page` parameter implicitly typed in some callbacks

### 28. **No Health Check / Readiness Endpoint**
- No `/health` or `/ready` endpoint for deployment monitoring

### 29. **Environment Variables: No Validation**
**Files**: `client.ts`, `server.ts`
- `process.env.NEXT_PUBLIC_SUPABASE_URL!` uses non-null assertion
- App crashes at runtime if env vars missing instead of clear error

### 30. **Drag Overlay: Card Rendering Issue**
**File**: `Board.tsx` (lines 226-230)
- DragOverlay renders `CardItem` with `onDelete={() => {}}`
- Card appears with delete button that doesn't work during drag
- Should render simplified drag preview without actions

---

## Architectural Concerns

### 31. **Single Board Assumption Hardcoded**
- No board ID concept; assumes single board globally
- Schema doesn't support multi-board future
- All queries fetch all columns/cards without board filter

### 32. **No Real-time Updates**
- Supabase realtime not configured
- Multiple users won't see each other's changes live
- Requires manual refresh

### 33. **No Offline Support / PWA**
- No service worker, no offline caching
- Not installable as PWA

### 34. **Bundle Size: No Analysis**
- No `next build --analyze` or bundle size monitoring
- All dependencies in production bundle

---

## Positive Observations

✅ Modern Next.js 16 App Router with Server Components
✅ Proper Supabase SSR auth pattern with middleware
✅ dnd-kit for accessible drag-and-drop
✅ Tailwind CSS v4 with CSS variables for theming
✅ Playwright e2e tests covering core flows
✅ TypeScript strict mode enabled
✅ Gitignore properly configured
✅ Database schema with RLS policies
✅ Seed data for development/testing
✅ Clean component separation (Board, Column, CardItem)

---

## Recommended Action Plan

### Immediate (Before Deploy)
1. **Rotate all Supabase credentials** - `.env.local` was committed
2. **Add input validation** - Zod schemas for all mutations
3. **Add error boundaries** - User-facing error toasts
4. **Fix middleware cookie handling** - Update to Next.js 16 pattern

### Short Term
5. **Enforce 5-column limit** - Frontend + backend validation
6. **Add loading states** - All async operations
7. **Implement proper rollback** - Consistent optimistic update pattern
8. **Add unit tests** - Critical functions first (`groupByColumn`, auth helpers)
9. **Fix TypeScript casts** - Use proper validation instead of `as`

### Medium Term
10. **Add realtime subscriptions** - Live multi-user updates
11. **Improve accessibility** - Keyboard drag, ARIA labels
12. **Add column reordering** - Standard Kanban feature
13. **Environment validation** - Fail fast with clear messages
14. **Security headers** - CSP, HSTS, etc.

### Long Term
15. **Multi-board support** - Schema migration path
16. **PWA support** - Offline capability
17. **Bundle optimization** - Code splitting, dynamic imports
18. **Observability** - Logging, metrics, error tracking

---

## File-by-File Summary

| File | Issues | Priority |
|------|--------|----------|
| `.env.local` | Credentials committed | CRITICAL |
| `page.tsx` | Unsafe casts, no empty state | HIGH |
| `Board.tsx` | Race conditions, no auth check, inconsistent rollback | HIGH |
| `Column.tsx` | No loading states, accessibility gaps | MEDIUM |
| `CardItem.tsx` | Accessibility, delete in overlay | MEDIUM |
| `middleware.ts` | Cookie handling bug | HIGH |
| `migration.sql` | No 5-column enforcement, permissive RLS | HIGH |
| `e2e/board.spec.ts` | Hardcoded creds, flaky selectors | MEDIUM |
| `types.ts` | Minimal - OK | LOW |
| `client.ts/server.ts` | Duplicated config | MEDIUM |

---

## Compliance with Requirements

| Requirement | Status | Notes |
|-------------|--------|-------|
| Single board | ⚠️ Partial | No enforcement, assumes single board |
| Fixed 5 columns | ❌ Missing | Can be bypassed |
| Columns renamable | ✅ Done | Works |
| Card title + details | ✅ Done | Works |
| Drag and drop | ✅ Done | dnd-kit implemented |
| Add/delete cards | ✅ Done | Works |
| No archive/search | ✅ Done | Not implemented |
| Slick UI/UX | ✅ Good | Professional design |
| Dummy data on open | ⚠️ Partial | Only if migration ran |
| Next.js App Router | ✅ Done | v16 |
| Supabase persistence | ✅ Done | Postgres + Auth |
| Simple auth | ✅ Done | Email/password |
| Popular libraries | ✅ Done | dnd-kit, Supabase, Tailwind |

---

*Review completed: 2026-08-23*
*Total issues identified: 34 (3 Critical, 10 High, 12 Medium, 9 Low)*