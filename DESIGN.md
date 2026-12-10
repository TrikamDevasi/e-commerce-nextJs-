---
name: chkstepan Dark Minimal
description: A stark, high-contrast dark system with oversized editorial typography and almost no ornament.
colors:
  primary: "#FDFDFD"
  secondary: "#9E9EFF"
  tertiary: "#374151"
  neutral: "#212121"
  surface: "#212121"
  surface-inset: "#1A1A1A"
  on-surface: "#FDFDFD"
  muted: "#A1A1AA"
  error: "#FF6B6B"
  border: "#374151"
typography:
  headline-display:
    fontFamily: "Thunder-LC, Barlow Condensed, sans-serif"
    fontSize: "64px"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "0em"
  headline-xl:
    fontFamily: "Thunder-LC, Barlow Condensed, sans-serif"
    fontSize: "48px"
    fontWeight: 900
    lineHeight: 0.98
    letterSpacing: "0em"
  headline-lg:
    fontFamily: "Thunder-LC, Barlow Condensed, sans-serif"
    fontSize: "32px"
    fontWeight: 900
    lineHeight: "38px"
    letterSpacing: "0em"
  headline-md:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: "29px"
    letterSpacing: "0em"
  headline-sm:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "24px"
    letterSpacing: "0em"
  body-lg:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "18px"
    fontWeight: 300
    lineHeight: 1.5
    letterSpacing: "0em"
  body-md:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "16px"
    fontWeight: 300
    lineHeight: 1.5
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "14.688px"
    fontWeight: 300
    lineHeight: 1.5
    letterSpacing: "0em"
  label-md:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "14.688px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0em"
  label-sm:
    fontFamily: "Nohemi, Hanken Grotesk, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0em"
rounded:
  none: "0px"
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"
spacing:
  xs: "6px"
  sm: "16px"
  md: "30px"
  lg: "50px"
  xl: "72px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "7px 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: "7px 16px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: "7px 16px"
    height: "40px"
---

# Design System: Kanso Market (chkstepan Dark Minimal)

## Overview

**Creative North Star: "Editorial Contrast Without Ornament"**

Kanso Market adopts the stark, high-contrast dark minimal visual system built around a seamless charcoal canvas (`#212121`), pure off-white ink (`#FDFDFD`), crisp `1px` borders (`#374151`), and oversized condensed display typography (`Thunder-LC` / `Barlow Condensed` at weight `900`) paired with light geometric body copy (`Nohemi` / `Hanken Grotesk`).

**Key Characteristics:**
- Flat elevation with zero drop shadows, gradients, or glassmorphism.
- Oversized typographic hierarchy with restrained UI chrome and no eyebrow kickers above headings.
- Sharp rectangular primary CTAs (`0px` radius) and subtle `4px`–`8px` surfaces.

## Colors

### Primary
- **Pure Off-White** (`#FDFDFD`): Primary foreground text, oversized display numerals, and filled primary action backgrounds.

### Secondary
- **Muted Periwinkle** (`#9E9EFF`): Reserved sparingly for active navigation states, interactive hover highlights, wishlist active indicators, and low-stock accents.

### Tertiary
- **Charcoal Border** (`#374151`): `1px` structural dividers, card outlines, table borders, and input strokes.

### Neutral
- **Charcoal Canvas** (`#212121`): Dominant page ground and card surface.
- **Deep Studio Well** (`#1A1A1A`): Inset ground for product artwork frames and table headers.
- **Readable Muted Ink** (`#A1A1AA`): Secondary descriptions and metadata while preserving contrast above 4.5:1.
- **Error** (`#FF6B6B`): Validation alerts, sold-out/cancelled states, and destructive actions.

## Typography

**Display Font:** `Thunder-LC` (with `Barlow Condensed` self-hosted via `next/font/google`)
**Body Font:** `Nohemi` (with `Hanken Grotesk` self-hosted via `next/font/google`)
**Mono Font:** `JetBrains Mono` (for SKUs, order numbers, and tabular totals)

## Layout

Container width is capped at `max-w-7xl` (`1280px`) with outer padding `16px` (`32px` on `sm+`) and vertical rhythm stepping through `16px`, `30px`, `50px`, and `72px`.

## Elevation & Depth

**The Flat-By-Default Rule.** Surfaces carry zero box shadows and zero backdrop blur. Hierarchy comes strictly from typographic scale, contrast, spacing, and `1px` `#374151` borders.

## Shapes

Primary action buttons use `0px` corners; secondary buttons and inputs use `4px`; cards use `8px`. Pill-shaped controls are avoided.

## Components

### Buttons
- **Primary (`.btn-primary`)**: `#FDFDFD` fill, `#212121` text, `0px` radius, `40px` height, `7px 16px` padding; transitions to `#9E9EFF` on hover.
- **Secondary (`.btn-secondary`)**: Transparent fill, `#FDFDFD` text, `1px solid #374151` border, `4px` radius, `40px` height.
- **Tertiary (`.btn-tertiary`)**: Transparent text link with zero padding and `#9E9EFF` hover shift.

### Cards / Containers
- **Surface (`.ds-card`)**: `#212121` fill, `1px solid #374151` border, `8px` radius, `16px` padding, no shadow.

### Inputs / Fields
- **Input (`.ds-input`)**: `#212121` fill, `1px solid #374151` border, `4px` radius, `40px` height, `#9E9EFF` border on focus.

## Do's and Don'ts

### Do:
- **Do** rely on scale, whitespace, and `1px` `#374151` borders for structure.
- **Do** keep `#9E9EFF` rare so it stays effective as an emphasis cue.
- **Do** render product artwork on `#1A1A1A` dark studio grounds.

### Don't:
- **Don't** add box shadows, gradients, glassmorphism, or pill badges.
- **Don't** place eyebrow/kicker labels above section headings.
- **Don't** crowd layouts with nested card containers.
