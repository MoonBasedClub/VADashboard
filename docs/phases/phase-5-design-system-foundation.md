                     # Phase 5: Design System Foundation

## Purpose
- Establish a comprehensive design system for VA Dashboard before the UI revamp begins.
- Preserve the current product direction: calm, operational, teal-led, and trustworthy.
- Turn the existing ad hoc styling into explicit tokens, components, patterns, and rules.
- Create one reference document that product, design, and engineering can use during the redesign.

## Implementation Status
- Design-system foundations are now implemented in code.
- Tokens were expanded in `app/globals.css` and wired into Tailwind in `tailwind.config.ts`.
- Shared UI primitives were updated in `components/ui/*`.
- The system has been applied across auth, dashboard, analytics, leads, calls, settings, onboarding, focus mode, and admin surfaces.

## Implemented File Map

### Foundations
- `app/globals.css`
- `tailwind.config.ts`

### Updated primitives
- `components/ui/button.tsx`
- `components/ui/card.tsx`
- `components/ui/input.tsx`
- `components/ui/textarea.tsx`
- `components/ui/badge.tsx`
- `components/ui/label.tsx`
- `components/ui/skeleton.tsx`

### New primitives and patterns
- `components/ui/form-field.tsx`
- `components/ui/progress.tsx`
- `components/ui/section-heading.tsx`
- `components/ui/empty-state.tsx`

### Updated shared layouts
- `components/layout/app-sidebar.tsx`
- `components/layout/topbar.tsx`
- `components/layout/auth-card.tsx`
- `components/layout/bento-metrics.tsx`
- `components/layout/page-transition.tsx`

### Updated product surfaces
- `app/(auth)/layout.tsx`
- `app/(auth)/sign-in/page.tsx`
- `app/(auth)/sign-up/page.tsx`
- `app/(dashboard)/layout.tsx`
- `app/(dashboard)/dashboard/page.tsx`
- `app/(dashboard)/analytics/page.tsx`
- `app/(dashboard)/calls/page.tsx`
- `app/(dashboard)/leads/page.tsx`
- `app/(dashboard)/settings/page.tsx`
- `app/welcome/page.tsx`
- `components/onboarding/onboarding-wizard.tsx`
- `app/(focus)/agent-template/page.tsx`
- `app/admin/layout.tsx`
- `components/admin/admin-nav.tsx`
- `components/admin/admin-organizations-table.tsx`
- `components/admin/admin-organization-detail.tsx`
- `components/admin/admin-webhooks-panel.tsx`

## Current Frontend Audit

### Source of truth today
- Global tokens live in `app/globals.css`.
- Tailwind semantic token wiring lives in `tailwind.config.ts`.
- Shared primitives live in `components/ui/*`.
- Shared layout patterns live in `components/layout/*`.
- The main surface area is spread across `app/(auth)/*`, `app/(dashboard)/*`, `app/welcome/page.tsx`, `app/(focus)/agent-template/page.tsx`, and `app/admin/*`.

### What already works
- The current palette has a usable brand direction: cool slate neutrals with a teal primary.
- The app already uses semantic CSS variables instead of hard-coded hex values in most primitives.
- Core primitives exist and are reusable: `Button`, `Input`, `Textarea`, `Label`, `Badge`, `Card`, `Skeleton`.
- The product tone is generally consistent with a B2B operations tool: quiet backgrounds, reserved accents, readable structure.
- Motion is restrained and mostly purposeful through `PageTransition` and onboarding step animation.

### Current gaps
- There is no documented design system, only local implementation choices.
- Token coverage is shallow: no documented typography scale, spacing scale, elevation system, container system, z-index system, or motion scale.
- Many visual decisions are embedded inline in components instead of being promoted into named tokens.
- The app relies heavily on `Card` as the default layout container, which flattens hierarchy.
- Component variants are incomplete. For example, `Button` and `Badge` are only partially modeled, while table/list/filter/empty/error/loading patterns are still implicit.
- State styling is inconsistent. Error, success, warning, info, and selected states do not yet share a single semantic contract.
- There is no dark theme policy, even though Tailwind is configured for class-based dark mode.
- Accessibility rules are not documented as product-level standards.

### Gap update after implementation
- Foundations are no longer token-light; the system now includes expanded color, radius, shadow, and motion tokens.
- Shared primitives are no longer limited to basic shadcn-style wrappers; they now include reusable form, progress, section-heading, and empty-state patterns.
- The remaining gap is mainly depth, not absence: chart language, dense data-table patterns, filters, and richer settings modules still need to be built on top of the new foundation.

## Design System Thesis

### Product character
VA Dashboard should feel like a high-trust operations console for service businesses using voice agents. It should read as:
- professional
- calm
- fast
- analytical
- quietly premium

### Aesthetic direction
- Linear-style restraint for product surfaces
- soft grid and signal-inspired backgrounds used sparingly
- teal as the core action color, not as a flood fill
- rounded geometry, but disciplined and not playful
- dense but breathable layouts
- strong text hierarchy over decorative chrome

### Design principles
1. Clarity before ornament.
2. System over one-off styling.
3. Status must be scannable in under a second.
4. Every surface earns its emphasis.
5. Motion should explain, not distract.
6. Accessibility is part of the default, not a cleanup pass.

## Foundations

### Color system

#### Brand intent
- Primary should stay in the current teal family.
- Neutral surfaces should stay cool rather than warm.
- Accent should support highlights, not compete with primary actions.

#### Primitive palette
Use a documented scale for each family instead of isolated HSL values:

```txt
Teal: 50 100 200 300 400 500 600 700 800 900 950
Slate: 50 100 200 300 400 500 600 700 800 900 950
Emerald: 100 200 300 400 500 600 700
Amber: 100 200 300 400 500 600 700
Rose: 100 200 300 400 500 600 700
Sky: 100 200 300 400 500 600 700
```

#### Semantic color tokens
- `color.bg.canvas`
- `color.bg.surface`
- `color.bg.surface-subtle`
- `color.bg.surface-strong`
- `color.bg.brand`
- `color.bg.brand-subtle`
- `color.bg.success-subtle`
- `color.bg.warning-subtle`
- `color.bg.danger-subtle`
- `color.text.primary`
- `color.text.secondary`
- `color.text.tertiary`
- `color.text.inverse`
- `color.text.brand`
- `color.text.success`
- `color.text.warning`
- `color.text.danger`
- `color.border.default`
- `color.border.subtle`
- `color.border.strong`
- `color.border.brand`
- `color.border.focus`
- `color.icon.default`
- `color.icon.muted`
- `color.icon.brand`

#### Recommended usage
- `primary` is for primary CTA, selected nav, active progress, and key metric emphasis.
- `secondary` should become a neutral support surface, not a pseudo-button color for every case.
- `accent` should be reserved for light callouts, assistive highlights, and decorative signal treatments.
- success, warning, and danger need semantic pairings for text, border, and fill instead of single badge colors.

#### Contrast standard
- Normal text: minimum 4.5:1
- Large text: minimum 3:1
- Non-text UI boundaries and indicators: minimum 3:1

### Typography system

#### Typeface policy
- Primary sans: keep the modern grotesk direction already implied by `"Söhne", "Avenir Next", "Segoe UI", sans-serif`.
- Secondary mono: use for prompts, transcripts, payload review, and internal tooling details.
- Do not introduce a third everyday typeface.

#### Type scale
- `text-xs`: metadata, helper labels
- `text-sm`: controls, support copy
- `text-base`: default body
- `text-lg`: emphasized body
- `text-xl`: section titles
- `text-2xl`: page titles
- `text-3xl`: major hero or focused workflow titles

#### Font weight map
- `regular` 400
- `medium` 500
- `semibold` 600
- `bold` 700

#### Typography roles
- `type.label`: compact control labels
- `type.body`: default app copy
- `type.body-strong`: metric-adjacent or important body copy
- `type.caption`: metadata and timestamps
- `type.title-section`: card/section titles
- `type.title-page`: route-level heading
- `type.metric`: primary numeric value

### Spacing system

Use an explicit 4px-based scale:

```txt
0 = 0
1 = 4px
2 = 8px
3 = 12px
4 = 16px
5 = 20px
6 = 24px
8 = 32px
10 = 40px
12 = 48px
16 = 64px
20 = 80px
24 = 96px
```

#### Spacing rules
- Page gutters: `16px` mobile, `32px` desktop
- Section stack inside app views: default `24px`
- Card internal padding: `24px`
- Form field gap: `8px`
- Control group gap: `12px`
- Major layout gap: `32px`

### Radius system
- `radius.sm` = 6px
- `radius.md` = 10px
- `radius.lg` = 12px
- `radius.xl` = 16px
- `radius.full` = 9999px

#### Radius rules
- Inputs, buttons, row containers: `md`
- Cards, modals, larger panels: `lg`
- Pills and badges: `full`

### Elevation system
- `shadow.xs`: hairline separation only
- `shadow.sm`: default panel elevation
- `shadow.md`: raised surfaces like auth shell or modal
- `shadow.focus`: focus halo using brand ring, not neutral glow

#### Elevation rules
- Most dashboard surfaces should rely on contrast and border before shadow.
- Large shadows should be rare and reserved for isolated entry points like auth or modal workflows.

### Motion system
- `motion.fast` = 150ms
- `motion.base` = 250ms
- `motion.slow` = 350ms

#### Motion curves
- `ease.standard`: general UI transitions
- `ease.exit`: fast fade/slide out
- `ease.emphasis`: used for onboarding and important directional movement

#### Motion rules
- Page transitions: fade + slight rise only
- Step flows: horizontal directional movement is allowed
- Hover: subtle lift or brightness shift, never both plus scale unless the element is a hero CTA
- Loading: skeletons or progress bars, not bouncing novelty motion

## Layout System

### App shell
- Sidebar + topbar + content is the canonical product template.
- Sidebar width should be tokenized and fixed.
- Topbar height should be tokenized and fixed.
- Main content width should be allowed to breathe instead of every screen defaulting to a narrow card.

### Containers
- `container.auth`: centered, narrow, isolated
- `container.app`: full-width with page gutters
- `container.focus`: wider editor surface for prompt and transcript work
- `container.admin`: constrained but denser than auth

### Section rules
- Each screen should have one dominant title area.
- Use cards for grouped content, not as the only way to create a page.
- Dense data views should move toward rows, sections, and split panels rather than stacked cards everywhere.

## Component Architecture

### Atoms
- Button
- Input
- Textarea
- Label
- Badge
- Skeleton
- Icon
- Divider
- Progress bar

### Molecules
- Form field
- Metric item
- Status pill
- Empty state block
- Inline action group
- Search or filter bar
- Row item
- Section heading

### Organisms
- App sidebar
- Topbar
- Onboarding step panel
- Metrics strip
- Calls list
- Leads list
- Analytics panel group
- Admin navigation
- Focus editor shell

### Templates
- Auth template
- Dashboard overview template
- Entity list template
- Detail panel template
- Wizard template
- Focus mode template
- Admin console template

## Canonical Component Specs

### Button
Required variants:
- `primary`
- `secondary`
- `outline`
- `ghost`
- `danger`

Required sizes:
- `sm`
- `md`
- `lg`

Rules:
- Minimum interactive height: 40px
- Icon-only buttons need square dimensions and accessible labels
- Hover, focus, disabled, loading, and pressed states must be documented

### Input and Textarea
Rules:
- Shared field styling should come from one tokenized field contract
- Error and success states must affect border, ring, and help text together
- Labels, hint text, and error text should belong to a documented form-field wrapper pattern

### Badge
Required variants:
- `neutral`
- `brand`
- `success`
- `warning`
- `danger`

Rules:
- Badge color should reflect system state, not decoration
- Avoid using brand and success interchangeably

### Card
Rules:
- Cards remain useful, but stop using them as the only page layout primitive
- Create variants like `default`, `subtle`, `interactive`, and `data`
- Formalize header, content, footer, and density options

### Lists and rows
Needed additions:
- Data row component
- Detail key-value grid
- Empty state pattern
- Loading state pattern
- Error state pattern

## Product Pattern Library

### Auth
- Keep the centered shell
- Strengthen visual identity with a more intentional hero-less background treatment
- Maintain one primary CTA and one secondary path

### Dashboard
- Use a metrics strip, then one primary insight region, then supporting regions
- Reduce placeholder-card sameness by introducing panel hierarchy and chart containers

### Calls and leads
- Standardize list row spacing, status placement, and metadata typography
- Introduce filters, summary bar, and empty/loading states before visual polish passes

### Onboarding
- Preserve directional motion
- Replace generic review block with a structured summary pattern
- Tokenize progress bar, step title, step helper copy, and action footer

### Focus mode
- This should become the highest-density productivity surface in the system
- Favor stronger editor hierarchy, sticky actions, and mono content zones

### Admin
- Reuse the core system, but with a slightly denser information architecture
- Avoid inventing a separate admin visual language

## Accessibility Standards

### Baseline
- WCAG 2.1 AA minimum
- Full keyboard navigation across auth, dashboard, onboarding, focus mode, and admin
- Visible focus ring on every interactive element
- Semantic headings in a valid outline order

### Required behavior
- Inputs need label association and error messaging
- Motion should respect reduced-motion preferences
- Status color must not be the only signal
- Icon-only actions require accessible names

## Content and Voice
- Headlines should be plainspoken, operational, and specific
- Supporting copy should describe the action or the system result
- Avoid vague marketing language inside the product UI
- Status copy should be short enough to scan in lists and dashboards

## Implementation Guidance

### Phase A: Token expansion
- Expand `app/globals.css` into a complete token layer for color, type, spacing, radius, shadow, and motion.
- Mirror those tokens cleanly in `tailwind.config.ts`.
- Name tokens semantically first, primitively second.

### Phase B: Primitive hardening
- Refactor `components/ui/*` to consume the full token contract.
- Introduce missing states and variants before building new screens.
- Add a documented `FormField` wrapper and `ProgressBar` primitive.

### Phase C: Pattern extraction
- Extract reusable list-row, empty-state, and section-heading patterns from dashboard, calls, leads, and admin.
- Replace repeated bordered `div` blocks with named components.

### Phase D: Layout refresh
- Rework auth, dashboard, onboarding, focus, and admin templates using the same layout rules.
- Reduce overuse of generic cards.

### Phase E: Visual polish
- Add stronger information hierarchy, spacing consistency, and high-value motion only after the system is stable.

## Definition Of Done
- A documented token system exists for color, typography, spacing, radius, elevation, and motion.
- Every shared primitive has explicit variants, sizes, and state rules.
- Dashboard, auth, onboarding, focus, and admin templates are defined in the system.
- Accessibility requirements are documented and testable.
- The redesign can proceed without re-litigating foundational UI decisions on each page.

## Current Outcome
- The redesign foundation is now live across the existing app shell.
- The interface has moved from generic card scaffolding toward a calmer, more structured operations-console aesthetic.
- Shared primitives now carry more of the design burden, which should make the next revamp passes faster and more consistent.
- The next major layer should focus on richer product-specific patterns: charts, filters, tables, detailed settings modules, and production-ready empty/loading/error states per screen.

## Immediate Redesign Priorities
1. Expand tokens and semantic naming in `app/globals.css` and `tailwind.config.ts`.
2. Harden `Button`, `Input`, `Textarea`, `Badge`, and `Card`.
3. Introduce form-field, progress, row, and empty-state patterns.
4. Redesign auth and dashboard templates first, because they define the core system feel.
5. Apply the system to onboarding, calls, leads, settings, focus mode, and admin.

## Notes
- This design system intentionally keeps the current teal/slate direction instead of replacing it.
- The goal is not to make the app louder; the goal is to make it more coherent, more premium, and easier to scale.
- This document is the foundation for the next phase: the full frontend redesign.
