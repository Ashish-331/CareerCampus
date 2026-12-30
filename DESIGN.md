---
name: CareerCompass
description: Calm, unhurried student career evaluation workspace in matte matcha-moss, raw-silk cream, and brushed antique brass.
colors:
  raw-silk-cream: "#F4EFE6"
  warm-ivory: "#FBF8F2"
  linen-muted: "#EAE3D5"
  matcha-tint: "#E3EAE4"
  matcha-moss: "#23382D"
  matcha-moss-hover: "#2D4639"
  charcoal-pine: "#16211B"
  sage-muted: "#4A5A51"
  antique-brass: "#B8863B"
  antique-brass-text: "#7D561C"
  antique-brass-light: "#E2B86B"
  border-vellum: "#DCD4C4"
  border-strong: "#BFB49E"
  state-success: "#245C42"
  state-error: "#9E2F2B"
typography:
  display:
    fontFamily: "Petrona, Georgia, serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Commissioner, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  mono:
    fontFamily: "Azeret Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "6px"
spacing:
  sm: "10px"
  md: "20px"
  lg: "36px"
components:
  button-primary:
    backgroundColor: "{colors.matcha-moss}"
    textColor: "{colors.raw-silk-cream}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
  button-primary-hover:
    backgroundColor: "{colors.matcha-moss-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.matcha-moss}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
---

# Design System: CareerCompass

## Overview

**Creative North Star: "Matcha & Brass"**

CareerCompass is an unhurried, editorial-grade evaluation workspace modeled on Kyoto tea pavilions and academic advising dossiers. It avoids sterile SaaS quiz templates, harsh dark dashboards, and gamified progress bars in favor of warm raw-silk cream surfaces, matte matcha-moss green anchors, and brushed antique brass accents.

**Key Characteristics:**
- Matte matcha-moss (`#23382D`) grounds the persistent header and active chapter/action states.
- Raw-silk cream (`#F4EFE6`) and warm ivory (`#FBF8F2`) keep long-form reading calm and glare-free.
- Brushed antique brass (`#B8863B`) is reserved strictly for structural hairlines, active focus rings, and selected radio indicators.

## Colors

The palette pairs warm neutral paper tones with deep matte botanical green and restrained antique brass.

### Primary & Neutral
- **Matcha Moss (`#23382D`)**: Top navigation band, primary buttons, active evaluation chapter item, and intro panel ground.
- **Raw-Silk Cream (`#F4EFE6`)**: Page background and primary text on dark matcha surfaces.
- **Warm Ivory (`#FBF8F2`)**: Elevated evaluation sheet, auth card, and score report rows.
- **Charcoal Pine (`#16211B`)**: Primary body ink on light surfaces.
- **Sage Muted (`#4A5A51`)**: Secondary descriptions and metadata (>=4.5:1 contrast on `#F4EFE6` and `#FBF8F2`).

### Accent & State
- **Antique Brass (`#B8863B`)**: 3px header rule, focus-visible ring, and selected radio indicator; **Antique Brass Text (`#7D561C`)** is used for small text on light backgrounds to maintain >=4.5:1 contrast.
- **Matcha Tint (`#E3EAE4`)**: Selected option background.
- **State Success (`#245C42`) / State Error (`#9E2F2B`)**: Completion badges and inline validation alerts.

## Typography

**Display / Body / Mono Fonts:** `Petrona` (serif display headings), `Commissioner` (humanist sans UI & body), and `Azeret Mono` (tabular-numeral counters and progress readouts).

### Hierarchy
- **Display** (`600`, `2rem`, `1.2` line-height, `-0.02em` tracking): Evaluation chapter headings and report title.
- **Question Prompt** (`600`, `1.1875rem`, `1.45` line-height, `68ch` max measure): Evaluation question stems.
- **Body** (`400`, `1rem`, `1.55` line-height, `65ch` max measure): Option labels, descriptions, and guidance notes.
- **Label-Mono** (`500`, `0.75rem`, `tabular-nums`): Question counters, chapter progress (`2/5`), and score readouts.

## Layout

Desktop uses a `1360px` max-width two-column grid (`320px` sticky left chapter rail + fluid evaluation sheet) with `44px` column gap. Below `900px`, the layout collapses to a single column with the auth form prioritized above the intro panel on mobile so the primary action sits in the first viewport.

## Elevation & Depth

Surfaces rely on tonal layering (`#F4EFE6` ground -> `#FBF8F2` sheet -> `#EAE3D5` guidance box) and `1px` vellum borders (`#DCD4C4`), paired with a single subtle sheet shadow (`0 2px 10px rgba(22, 33, 27, 0.05)`).

## Shapes

Sharp, restrained corners: `4px` (`--radius-sm`) on buttons, inputs, option rows, and chapter items; `6px` (`--radius-md`) on main evaluation sheets and cards. Full borders and surface tints indicate selection—never one-sided accent stripes on rounded boxes.

## Components

- **Buttons:** Primary (`#23382D` fill, `#F4EFE6` ink, `2px` `#B8863B` bottom rule on sharp `4px` radius); Secondary (`1px` `#23382D` outline). Both include hover, disabled (`0.45` opacity), and `:focus-visible` brass outline states.
- **Radio Options:** Full-width `1px` bordered rows on `#F4EFE6` that shift to `#E3EAE4` tint and `#23382D` border with a `6px` `#B8863B` ring when selected.
- **Chapter Rail:** Left navigation list with `lucide-react` completion icons (`CheckCircle2` / `Circle`) and tabular `answered/total` counts.

## Do's and Don'ts

- **Do** keep `tabular-nums` on all progress counters and category scores.
- **Do** label synthetic preview data clearly whenever the live PostgreSQL database is unseeded.
- **Don't** add eyebrows/kickers above headings or one-sided border stripes on rounded cards.
- **Don't** introduce modals for flows that work cleanly inline (such as chapter review and submission).
