# Design

<!-- impeccable:design-schema 1 -->

## Direction

A learning marketplace in the spirit of Udemy: white canvas, near-black ink, one saturated purple, thin gray rules, dense course cards, and bold editorial headings. The interface should feel like a catalogue of serious practice, not a SaaS dashboard. Purple marks action and progress; it is not a background wash.

Reference: Udemy's public catalogue and course-detail patterns (navigation density, card anatomy, badge hierarchy, dark footer). No Udemy assets, logo, copy, or proprietary font are used.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `brand-600` | `#a435f0` | Primary buttons, links, active nav, progress |
| `brand-700` | `#8710d8` | Hover and pressed states |
| `brand-50` | `#f7f0fe` | Selected rows, subtle callouts |
| `ink-900` | `#1c1d1f` | Headings, body emphasis, dark bands, footer |
| `ink-700` | `#2d2f31` | Secondary headings |
| `ink-500` | `#6a6f73` | Muted body copy and metadata |
| `ink-200` | `#d1d7dc` | Borders and dividers |
| `ink-50` | `#f7f9fa` | Page canvas and quiet panels |
| `star` | `#e59819` | Rating stars only |
| `deal` | `#eceb98` | Best-value / highlight badges |
| `success` | `#1e7a52` | Passed and verified states |
| `danger` | `#b32d0f` | Errors and destructive actions |

Body text on white is `ink-900`; muted text is `ink-500` or darker. Brand purple on white meets contrast for large text and UI; use `brand-700` for small text links.

## Dark Theme

The interface supports a light and dark theme. Theme choice is class-based (`darkMode: 'class'`), applied to `<html>` by a synchronous inline script before first paint, persisted in `localStorage.theme`, and defaults to the operating system preference when nothing is stored. A `ThemeToggle` appears in the public header, learner top bar, admin header, auth shell, verification page, and error pages.

Neutral surfaces are expressed through semantic tokens so both themes stay consistent. Fixed brand and dark bands (`ink-900`, `ink-950`) remain dark in both themes.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `surface` | `#ffffff` | `#1c1d1f` | Cards, headers, inputs, panels |
| `canvas` | `#f7f9fa` | `#111213` | Page canvas and quiet fills |
| `subtle` | `#f2f3f5` | `#2d2f31` | Neutral badges, progress tracks |
| `line` | `#d1d7dc` | `#2d2f31` | Borders and dividers |
| `line-strong` | `#b8bfc4` | `#3e4143` | Input and control borders |
| `body` | `#1c1d1f` | `#f2f3f5` | Primary text and strong borders |
| `body-soft` | `#3e4143` | `#d1d7dc` | Secondary headings and labels |
| `muted` | `#6a6f73` | `#9da3a7` | Body copy, metadata, icons |
| `faint` | `#9da3a7` | `#8b9196` | Placeholders and de-emphasised detail |
| `accent` | `#8710d8` | `#c48ef7` | Links, eyebrows, active text |
| `accent-strong` | `#6d0fb0` | `#ddc0fb` | Text on accent-soft surfaces |
| `accent-soft` | `#f7f0fe` | `#2f074c` | Selected rows, callouts, info badges |
| `accent-line` | `#ddc0fb` | `#6d0fb0` | Accent borders and hover rules |
| `accent-ring` | `#efe0fd` | `#4d0b7c` | Focus rings on inputs |

Status colors (success, warning, error) use the same hue in both themes but swap to dark-tinted backgrounds with light text. Disabled primary buttons are dimmed in both themes. Print always reverts to the light palette so certificates remain legible on paper.

## Typography

- Family: `"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. No proprietary Udemy font.
- Display and headings: weight 700–800, letter-spacing `-0.02em`, tight line-height (1.1–1.25).
- Body: 14–16 px, line-height 1.5–1.65.
- Metadata and badges: 12 px, weight 600.
- Scores and codes: tabular numerals; verification codes in monospace.
- No serif faces, no all-lowercase styling, no oversized decorative quotations.

## Layout

- Page container: 1340 px max, 16/24/32 px responsive gutters.
- Marketing: full-width bands with strong horizontal rules; hero uses a two-column split at `lg`.
- App: 260 px `surface` sidebar + sticky 64 px top bar; content on a `canvas` background with `surface` cards.
- Grid: 3-up course cards on wide screens, 2-up on tablet, 1-up on mobile.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64. Prefer generous section spacing over nested padding.
- Radii: 4 px for buttons, inputs, cards, and badges; pills only for search, avatars, and filter chips.
- Shadows: borders do the structural work. Hover cards get `0 2px 4px rgb(0 0 0 / .08), 0 4px 12px rgb(0 0 0 / .08)`; no permanent floating shadows.

## Components

- **Buttons:** 4 px radius, 600 weight, 40–48 px height, purple fill with white text; secondary is a 1 px `body` border on `surface`; ghost is text-only. Visible focus ring in `brand-500`.
- **Course card:** 16:9 generated thumbnail, 1 px border, title 700 at 16–18 px, muted meta row, status badge, footer action. The title and the footer action link to the course; the card raises on hover.
- **Badges:** 4 px radius, 12 px semibold. Yellow `deal` for highlight, green for passed, purple-soft for in progress, white outline for neutral.
- **Progress:** 4–8 px track in `subtle`, fill in `brand-600`; pair with a numeric label.
- **Navigation:** `surface` panels, 1 px `line` rules, active item gets accent text, an accent-soft fill, and a 2 px purple edge. Avoid dark app chrome outside fixed marketing and auth bands.
- **Panels:** `surface` with a 1 px `line` border; callouts use `accent-soft` or `canvas`, never gradients as the primary surface.
- **Thumbnails:** generated from typography and CSS geometry (grid lines, arcs, numerals) in the brand/ink palette. No stock photography and no fake instructor portraits.

## Motion

- 150 ms ease for color and border changes; 200 ms for shadow and small translate.
- Hover lift is at most 2 px. No parallax, looping animation, or entrance animation that delays content.
- Respect `prefers-reduced-motion`.

## Content Rules

- Use real course data and real feature facts. Never invent ratings, enrolment counts, prices, testimonials, or outcomes.
- Headline case for headings; sentence case for body and buttons.
- Numbers are specific when known: “41 terms”, “4 core activities”, “Pass mark 70%”.

## Accessibility

- Maintain WCAG 2.2 AA contrast; purple text below 18 px uses `brand-700` or darker.
- Every generated thumbnail is decorative and hidden from assistive technology; the card title carries the meaning.
- Status always has text, never color alone.
- Focus states are visible on all interactive elements, including cards and nav.
- Tables and forms keep their existing labels and semantics.
