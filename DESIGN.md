---
name: "EnglishCoach — Hành trình Gamification"
description: "Warm, tactile, adventure-driven English learning design system for Vietnamese adult learners and developers."
---

## Overview

**EnglishCoach** is a personal AI-powered English learning hub designed for Vietnamese adult learners and software developers studying 20–25 minutes a day. The visual language blends warm, motivating gamification with crisp, legible study surfaces: creamy paper-warm grounds, tactile 2px borders, subtle bottom-lip button shadows, and clear color-coded learning cues that keep daily habits inviting without visual noise.

## Colors

The palette pairs an energetic burnt-orange **Primary** (`#B83B00`) for active frontier CTAs with a deep **Secondary** teal (`#0F766E`) for completed milestones and a **Tertiary** cobalt (`#005DA8`) for AI coaching and grammatical tags. Warm amber (`#92400E` on `#FEF3C7`) signals streaks and Golden-Time SRS alerts.

```yaml
colors:
  primary: "#B83B00"
  on-primary: "#FFFFFF"
  primary-container: "#FFEDE7"
  on-primary-container: "#8F2E00"
  secondary: "#0F766E"
  on-secondary: "#FFFFFF"
  secondary-container: "#CCFBF1"
  on-secondary-container: "#0F766E"
  tertiary: "#005DA8"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#EBF1FF"
  on-tertiary-container: "#005DA8"
  amber: "#92400E"
  amber-container: "#FEF3C7"
  background: "#FFF8F6"
  on-background: "#261813"
  surface: "#FFFFFF"
  on-surface: "#261813"
  surface-container-low: "#FFF1EC"
  surface-container: "#FFE9E2"
  on-surface-variant: "#5A4138"
  outline: "#8E7166"
  outline-variant: "#F0D5CB"
  primary-border: "#FFB599"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
```

## Typography

**Lexend** anchors headings, navigation, and tactile buttons with friendly geometric clarity across Vietnamese diacritics. **Plus Jakarta Sans** handles body copy, hints, and explanations, while **JetBrains Mono** renders IPA phonetics, timers, and keyboard shortcuts.

```yaml
typography:
  display-lg:
    fontFamily: "Lexend"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Lexend"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Lexend"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Lexend"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.1px
  headline-sm:
    fontFamily: "Lexend"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lexend"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Lexend"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Lexend"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a `1440px` max-width container with a 12-column grid (`20px`–`24px` gutters) and a `248px` left navigation rail on the home hub, or focused studio layouts for Flashcards and AI 1–1 sessions. Mobile screens (`390px`) use a single-column vertical flow with a sticky top bar and 5-tab bottom navigation bar.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Depth is communicated through **2px warm structural borders** (`outline-variant` `#F0D5CB` or `primary-border` `#FFB599`) paired with **tactile bottom-lip shadows** (`0 4px 0 #F0D5CB` on cards, `0 4px 0 #8F2E00` on primary buttons) rather than blurry drop shadows. Surfaces step from warm cream (`background` `#FFF8F6`) to crisp white (`surface` `#FFFFFF`) and soft peach (`surface-container-low` `#FFF1EC`).

## Shapes

Generous rounded corners reinforce an approachable, game-like feel: `24px` (`xl`) for primary feature cards, `16px` (`lg`) for action buttons and navigation pills, `12px` (`md`) for inner chips and hint boxes, and `9999px` (`full`) for status badges and streak pills.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel snappy and tactile: primary buttons lift slightly on hover and press down cleanly into their bottom-lip shadow.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI navigation, headings, hints, and CTAs are written in natural, encouraging **Vietnamese**, paired with authentic English vocabulary, IPA phonetics, and workplace examples. Button labels name clear actions (`Học tiếp`, `Ôn 18 thẻ ngay`, `Nhấn để đọc`, `Lưu vào Kho thẻ SRS`). Part-of-speech tags always appear in clear Vietnamese (`Cụm động từ (v. phr)`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
