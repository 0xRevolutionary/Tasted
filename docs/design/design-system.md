# Design System

This document defines the reusable UI patterns, interaction principles, and design conventions used throughout the application.

The goal is consistency.

Visual implementation lives in Figma.

---

# Principles

The platform follows five design principles.

## 1. Content First

Food is always the primary visual element.

Users should notice the food before any interface controls.

---

## 2. Minimal Friction

Common actions should require as few interactions as possible.

Examples:

- Like in one tap
- Save in one tap
- Order in one tap

---

## 3. Mobile First

Design starts from mobile.

Desktop layouts expand naturally from mobile rather than being designed independently.

---

## 4. Familiar Patterns

Do not reinvent common social interactions.

Users already understand:

- Instagram
- Pinterest
- TikTok

Navigation should feel familiar.

---

## 5. Consistency

The same action should always look and behave the same.

Example:

Every Like button should look identical.

---

# Layout System

## Mobile

Bottom Navigation

Single-column feed

Large touch targets

---

## Tablet

Two-column layouts

Collapsible navigation

---

## Desktop

Side navigation

Single-column feed

---

# Navigation

Primary Navigation

- Home
- Search
- Create
- Notifications
- Profile

Desktop may additionally expose:

- Orders
- Messages

---

# Component Library

Reusable components.

## Buttons

Primary Button

Secondary Button

Danger Button

Icon Button

Floating Action Button

---

## Cards

Post Card

Recipe Card

Restaurant Card

Collection Card

Notification Card

Order Card

---

## Inputs

Text Input

Search Bar

Dropdown

Tag Selector

Image Upload

---

## Navigation Components

Top Navigation

Bottom Navigation

Sidebar

Breadcrumbs (Admin only)

---

## Feedback Components

Loading Spinner

Skeleton Loader

Empty State

Error State

Success Message

Toast Notification

Modal

Dialog

---

# Post Card

Purpose

Display food content.

Contains

- Author
- Timestamp
- Media
- Caption
- Tags
- Actions

Actions

❤️ Like

💬 Comment

🔖 Save

📤 Share

🛒 Order (optional)

---

# Restaurant Card

Contains

- Logo

- Name

- Cuisine

- Rating

- Follow

---

# Recipe Card

Contains

- Image

- Cooking Time

- Difficulty

- Save

---

# Forms

Every form should provide:

- Validation

- Error messages

- Loading state

- Success state

---

# States

Every interactive component supports:

Default

Hover

Pressed

Focused

Disabled

Loading

Error

Success

---

# Icons

Use one icon library throughout the application.

Examples

Lucide

or

Material Symbols

Never mix icon sets.

---

# Spacing

Spacing follows the Figma FDS scale on a 4px grid.

Named steps: 2XS 2, XS 4, S 8, M 12, L 16, XL 24, 2XL 32, 3XL 40.

Larger steps: 4XL 48, 5XL 56, 6XL 64, 7XL 72, 8XL 80, 9XL 88, 10XL 96, 11XL 104, 12XL 112.

Tailwind's numeric scale expresses the same values (p-4 = 16px); named steps are also available (p-l, gap-xl).

Avoid arbitrary spacing.

---

# Radius

Corners follow the Figma FDS scale.

Steps: XS 4px, S 8px, M 12px, L 16px.

Pill and circle use 9999px and 50%.

Utilities: rounded-xs, rounded-s, rounded-m, rounded-l, rounded-pill, rounded-circle.

---

# Elevation

Shadows follow the Figma FDS scale, L1 through L6.

Use the level that matches the component's depth; do not invent custom shadows.

No blur scale is exposed in the current frontend. If a translucent surface needs
one, add a token scale and map it in the Tailwind theme instead of hardcoding a
value.

---

# Typography

Roles mirror the Figma FDS type scale (identical values on web, iOS and Android).

Headings (Semibold): 5XL 72/80, 4XL 64/72, 3XL 56/64, 2XL 48/56, XL 40/48, L 32/40 — letter spacing -1px.

Headings M 24/32, S 20/28 and XS 16/24 use -.5px letter spacing; 2XS 14/20 uses 0.

Text: XL 20/28, L 16/24, M 14/20, S 12/16, XS 10/14 — letter spacing 0.

Text styles come in Regular and Semibold; headings are always Semibold.

Values live in Figma and are mirrored in frontend/src/styles/tokens/typography.css.

Utilities: text-heading-* and text-xl, text-l, text-m, text-s, text-xs — each carries size, line height and letter spacing.

Avoid custom sizes unless necessary.

---

# Colors

Two layers, mirroring Figma (FDS): primitives, then semantic roles.

Primitives: Brand, Neutral, and the Blue, Purple, Violet, Red, Pink, Orange, Yellow, Green, Teal and Cyan scales.

Semantic roles (what components use): Content, Background, Border; the "Primary/White" primitive is exposed directly as bg-white.

Content: Primary, Secondary, Tertiary, their Inverses, Disabled, Brand, Link (default, hover, pressed), Info, Notice, Negative, Positive and their Bold variants.

Background: Primary, Hover, Pressed, Selected, Disabled, Inverse, Brand (default, hover, pressed), Info, Notice, Negative, Positive and their Subtle variants.

Border: Primary, Secondary, Tertiary, Disabled, Brand, Inverse, Focus, Info, Notice, Negative, Positive, Mono.

Figma's Surface L0-L6 colour steps are deliberately unused; elevation is expressed with shadow-l1 to shadow-l6, and white backgrounds come from bg-white.

Exact color values are maintained in Figma and mirrored in frontend/src/styles/tokens/colors.css; components use the semantic roles only.

---

# Accessibility

Minimum touch target:

44 × 44 px

Support keyboard navigation.

Maintain sufficient contrast.

Provide alt text for uploaded images where applicable.

---

# Responsive Rules

Desktop

- Hover interactions
- Multi-column layouts

Mobile

- Gesture friendly
- Bottom navigation
- Large buttons

---

# Animation

Animations should support usability.

Examples

- Page transitions
- Loading indicators
- Button feedback

Avoid decorative animations.

---

# Design Assets

Source of truth:

design/

- wireframes.fig
- prototype.fig
- components.fig

All visual changes should originate from these files.
