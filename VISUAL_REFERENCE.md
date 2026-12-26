# Eldridge Carousel - Visual Reference Guide

## Hero Section Layout Diagram

### Desktop View (1024px+)
```
┌──────────────────────────────────────────────────────────┐
│                    NAVBAR (Sticky)                       │
├──────────────────────────────────────────────────────────┤
│  HERO SECTION                                            │
│  ┌────────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │  TEXT COLUMN (50%)    CAROUSEL COLUMN (50%)       │  │
│  │  ┌─────────────────┐ ┌──────────────────────────┐ │  │
│  │  │ Financial       │ │                          │ │  │
│  │  │ Inclusion for   │ │  ╔════════════════════╗  │ │  │
│  │  │ Africa          │ │  ║  IMAGE CAROUSEL   ║  │ │  │
│  │  │                 │ │  ║  (Auto-rotating)  ║  │ │  │
│  │  │ Empowering      │ │  ║  5s intervals     ║  │ │  │
│  │  │ Dreams          │ │  ║                   ║  │ │  │
│  │  │ Transforming... │ │  ║  3 Images:        ║  │ │  │
│  │  │                 │ │  ║  • Farmer         ║  │ │  │
│  │  │ Description     │ │  ║  • Entrepreneur  ║  │ │  │
│  │  │ text here       │ │  ║  • Education      ║  │ │  │
│  │  │                 │ │  ║                   ║  │ │  │
│  │  │ [CTA] [Learn]   │ │  ║ Fade transitions ║  │ │  │
│  │  │                 │ │  ║ 700ms            ║  │ │  │
│  │  │ ★★★★★ 4.9     │ │  ╚════════════════════╝  │ │  │
│  │  │ 12 countries    │ │                          │ │  │
│  │  └─────────────────┘ └──────────────────────────┘ │  │
│  │                                                    │  │
│  └────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────┤
│                   CONTENT BELOW                          │
└──────────────────────────────────────────────────────────┘
```

### Tablet View (640px - 1024px)
```
┌─────────────────────────────────────┐
│        NAVBAR (Sticky)              │
├─────────────────────────────────────┤
│      HERO SECTION                   │
│  ┌─────────────────────────────┐    │
│  │ TEXT CONTENT                │    │
│  │ Headline, Description, etc. │    │
│  └─────────────────────────────┘    │
│  ┌─────────────────────────────┐    │
│  │   CAROUSEL (Full width)     │    │
│  │   ╔═══════════════════════╗ │    │
│  │   ║   IMAGE CAROUSEL     ║ │    │
│  │   ║ (Auto-rotating, 5s)  ║ │    │
│  │   ║ Fade transitions      ║ │    │
│  │   ╚═══════════════════════╝ │    │
│  └─────────────────────────────┘    │
├─────────────────────────────────────┤
│      CONTENT BELOW                  │
└─────────────────────────────────────┘
```

### Mobile View (< 640px)
```
┌──────────────────┐
│   NAVBAR         │
├──────────────────┤
│  HERO SECTION    │
│  ┌────────────┐  │
│  │ CAROUSEL   │  │
│  │ Full width │  │
│  │  ╔══════╗  │  │
│  │  ║ IMG  ║  │  │
│  │  ║ 1/3  ║  │  │
│  │  ╚══════╝  │  │
│  └────────────┘  │
│  ┌────────────┐  │
│  │ TEXT       │  │
│  │ Headline   │  │
│  │ Desc       │  │
│  │ Buttons    │  │
│  └────────────┘  │
├──────────────────┤
│ CONTENT BELOW    │
└──────────────────┘
```

## Carousel Animation Timeline

```
Time (seconds)     Image Display      Transition
─────────────────────────────────────────────────
0s                 Image 1 (100%)     ─
                   Image 2 (0%)
                   Image 3 (0%)

0.7s               Image 1 (0%)       Fade out
                   Image 2 (100%)  ← Fade in
                   Image 3 (0%)

4.3s               Image 2 (100%)     ─
                   Image 3 (0%)
                   Image 1 (0%)

5.0s               Image 2 (0%)       Fade out
                   Image 3 (100%)  ← Fade in
                   Image 1 (0%)

9.3s               Image 3 (100%)     ─
                   Image 1 (0%)
                   Image 2 (0%)

10s                Image 3 (0%)       Fade out
                   Image 1 (100%)  ← Fade in
                   Image 2 (0%)

... (loop continues)
```

## Carousel States

### Default State (Auto-rotating)
```
┌─────────────────────┐
│   Carousel         │
│  ┌───────────────┐  │
│  │               │  │
│  │  Auto-rotate  │  │
│  │   5 seconds   │  │
│  │               │  │
│  │  Fade: 700ms  │  │
│  │               │  │
│  └───────────────┘  │
│                     │
│  Interaction:       │
│  ✓ Hover → Pause    │
│  ✓ Leave → Resume   │
└─────────────────────┘
```

### With Dots Navigation
```
┌─────────────────────┐
│   Carousel         │
│  ┌───────────────┐  │
│  │               │  │
│  │  Auto-rotate  │  │
│  │   5 seconds   │  │
│  │               │  │
│  └───────────────┘  │
│  ● ○ ○              │ ← Dots (clickable)
│                     │  Current = Active
└─────────────────────┘
```

### With Arrow Navigation
```
┌─────────────────────────┐
│   Carousel             │
│ ◀ ┌───────────────┐ ▶  │
│   │               │    │
│   │  Auto-rotate  │    │
│   │   5 seconds   │    │
│   │               │    │
│   └───────────────┘    │
└─────────────────────────┘
```

## Color Gradient Scheme

### Image 1: Farmer (Green Gradient)
```
┌────────────────────┐
│ Bright Green       │
│    #4ade80         │
│       ↓            │
│   Linear           │
│   Gradient         │
│       ↓            │
│ Dark Green         │
│    #15803d         │
└────────────────────┘
```

### Image 2: Entrepreneur (Blue Gradient)
```
┌────────────────────┐
│ Bright Blue        │
│    #60a5fa         │
│       ↓            │
│   Linear           │
│   Gradient         │
│       ↓            │
│ Dark Blue          │
│    #1e40af         │
└────────────────────┘
```

### Image 3: Education (Purple Gradient)
```
┌────────────────────┐
│ Bright Purple      │
│    #c084fc         │
│       ↓            │
│   Linear           │
│   Gradient         │
│       ↓            │
│ Dark Purple        │
│    #7c3aed         │
└────────────────────┘
```

## Page Structure Hierarchy

```
Root (EldridgeSite)
├── Navbar
│   ├── Logo
│   ├── Brand name
│   ├── Navigation menu
│   │   ├── Services (dropdown)
│   │   ├── Impact (link)
│   │   ├── Pricing (link)
│   │   ├── About (link)
│   │   └── FAQ (link)
│   └── Action buttons
├── Hero Section ← CAROUSEL HERE
│   ├── Left column (text)
│   │   ├── Eyebrow
│   │   ├── Headline
│   │   ├── Description
│   │   ├── CTA buttons
│   │   └── Social proof
│   └── Right column (media)
│       └── Carousel ★ NEW
│           ├── Image 1 (Farmer)
│           ├── Image 2 (Entrepreneur)
│           └── Image 3 (Education)
├── LogoCloud (Partners)
├── Services Section (6 cards)
├── Impact Section (2 feature rows)
├── Statistics Band (4 metrics)
├── Process Section (4 steps)
├── Testimonials (3 quotes)
├── Pricing Section (3 tiers)
├── Team Section (4 members)
├── Blog Section (3 articles)
├── FAQ Section (5 questions)
├── CTA Band
├── Contact Section
│   ├── Contact form
│   └── Contact details
└── Footer
    ├── Company info
    ├── Social links
    ├── Newsletter signup
    ├── Link columns
    └── Legal links
```

## Responsive Breakpoints

```
Mobile (xs-sm)              Tablet (sm-lg)              Desktop (lg+)
< 640px                     640px - 1024px              > 1024px
│                           │                           │
├─ Carousel:                ├─ Carousel:                ├─ Carousel:
│  Full width               │  Centered                 │  50% width
│  Stacked below            │  Below text               │  Beside text
│                           │                           │
├─ Typography:              ├─ Typography:              ├─ Typography:
│  Smaller text             │  Medium text              │  Larger text
│  Mobile-optimized         │  Balanced spacing         │  Full spacing
│                           │                           │
├─ Spacing:                 ├─ Spacing:                 ├─ Spacing:
│  Compact padding          │  Medium padding           │  Large padding
│  Reduced gaps             │  Balanced gaps            │  Generous gaps
│                           │                           │
└─ Touch-friendly           └─ Hybrid input             └─ Mouse/keyboard
   38px+ tap targets           40px+ targets              44px+ targets
```

## Interaction Flow

```
                    User Visits Page
                          ↓
                   Carousel renders
                    (Image 1 shown)
                          ↓
         ┌─ AutoRotate = true?
         │        ↓ YES
         │   Start interval (5s)
         │        ↓
         │ Every 5 seconds:
         │   Current index++
         │        ↓
         │ Trigger fade animation
         │  (opacity: 0 → 1)
         │        ↓
         │ Display new image
         │        ↓
         ↓
    User hovers?
         │
    YES  ├─→ Pause rotation
         │   Clear interval
         │   Wait for mouse leave
         │
    NO   └─→ Continue auto-rotate

    User leaves?
         │
    YES  ├─→ Resume rotation
         │   Restart interval
         │
    NO   └─→ Remain paused

    User clicks dots/arrows?
         │
    YES  ├─→ Jump to selected slide
         │   Trigger fade animation
         │   Reset timer
         │
    NO   └─→ Continue current behavior
```

## Customization Checklist

### Visual Customization
- [ ] Image files (farmer, entrepreneur, education)
- [ ] Gradient colors (adjust from/to colors)
- [ ] Text content (headline, description, etc.)
- [ ] Button text and links
- [ ] Font family (modern vs editorial)

### Behavior Customization
- [ ] Rotation interval (5000ms)
- [ ] Transition duration (700ms)
- [ ] Show/hide dots
- [ ] Show/hide arrows
- [ ] Auto-rotate on/off

### Theme Customization
- [ ] Primary color (blue)
- [ ] Secondary color (green)
- [ ] Accent colors
- [ ] Dark mode support
- [ ] Font sizes and weights

---

**Visual Reference Version**: 1.0
**Last Updated**: December 8, 2026
