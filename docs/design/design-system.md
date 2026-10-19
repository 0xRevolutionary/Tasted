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

Use a consistent spacing scale.

Example

4px

8px

12px

16px

24px

32px

48px

Avoid arbitrary spacing.

---

# Typography

Use a limited typography hierarchy.

Heading 1

Heading 2

Heading 3

Body

Caption

Button

Avoid custom sizes unless necessary.

---

# Colors

Two layers, mirroring Figma (FDS): primitives, then semantic roles.

Primitives: Brand, Neutral, and the Blue, Purple, Violet, Red, Pink, Orange, Yellow, Green, Teal and Cyan scales.

Semantic roles (what components use): Content, Background, Border, Surface.

Content: Primary, Secondary, Tertiary, their Inverses, Disabled, Brand, Link (default, hover, pressed), Info, Notice, Negative, Positive and their Bold variants.

Background: Primary, Hover, Pressed, Selected, Disabled, Inverse, Brand (default, hover, pressed), Info, Notice, Negative, Positive and their Subtle variants.

Border: Primary, Secondary, Tertiary, Disabled, Brand, Inverse, Focus, Info, Notice, Negative, Positive, Mono.

Surface: L0 to L6 elevation levels (all white today).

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
