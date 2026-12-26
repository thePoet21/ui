# Eldridge Finance Site - Theme & Carousel Configuration Guide

## Quick Start

The Eldridge Finance website now includes a fully functional carousel component in the hero section. Here's what's new:

### File Structure
```
packages/ui/src/components/site/
  ├── Carousel.tsx          (New carousel component)
  ├── carousel.css          (Carousel styling)
  └── ...existing files

apps/website/src/
  ├── EldridgeSite.tsx       (New Eldridge site using carousel)
  ├── Site.tsx              (Original Lakeview site)
  ├── main.tsx              (Updated with site switcher)
  └── ...existing files

CAROUSEL_DOCUMENTATION.md   (Detailed carousel docs)
ELDRIDGE_THEME_GUIDE.md     (This file)
```

## Carousel Features

### Auto-Rotating Images
✅ Images automatically rotate every 5 seconds
✅ Pause on hover (users can read content)
✅ Smooth fade transitions (700ms duration)
✅ No navigation dots or arrows (clean minimal look)

### Responsive Design
✅ Desktop: 4:3 aspect ratio, text left + carousel right
✅ Tablet: Maintained 4:3 ratio with proper spacing
✅ Mobile: Full-width carousel, stacked layout

## Theme Configuration

### Color Scheme

Eldridge uses a **blue and green theme** to represent financial growth and trust:

```css
/* Primary Colors */
--poet-primary: #2563eb;        /* Blue - Trust and professionalism */
--poet-secondary: #16a34a;      /* Green - Growth and positive impact */

/* Gradients in Hero */
from-green-400 to-green-600     /* Farmer image gradient */
from-blue-400 to-blue-600       /* Entrepreneur image gradient */
from-purple-400 to-purple-600   /* Financial education gradient */
```

### Font Configuration

```tsx
const theme: PoetTheme = {
  ...presets[preset],
  // Modern sans-serif (default)
  fontDisplay: 'Inter, system-ui, sans-serif',
  // Or editorial serif (optional)
  fontDisplay: '"Fraunces", Georgia, serif',
}
```

### Spacing & Layout

```tsx
// Hero split layout configuration
<Hero
  variant="split"              // Text left, media right
  fullHeight={false}           // Don't stretch to viewport
  underNav={true}              // Account for sticky navbar
  size="xl"                    // Extra large container
/>
```

## Site Switcher

A button at the bottom-right corner allows toggling between sites:
- **Eldridge**: Finance-focused site with carousel
- **Lakeview**: Original design studio site

```tsx
<div className="fixed bottom-4 right-4 z-50 flex gap-2">
  <button onClick={() => setSiteType('eldridge')}>Eldridge</button>
  <button onClick={() => setSiteType('lakeview')}>Lakeview</button>
</div>
```

## Customizer Panel

The Customizer allows real-time theme adjustments:

### Preset Themes
- **default**: Light gray background
- **blue**: Primary blue tones
- **brand**: Eldridge brand colors
- **dark**: Dark mode (inverted)
- **muted**: Soft, muted tones

### Design Options
```tsx
interface SiteDesign {
  navbar: 'transparent' | 'solid' | 'blur' | 'floating' | 'brand'
  hero: 'background' | 'split' | 'centered' | 'minimal'
  sections: 'mixed' | 'light' | 'dark'
  footer: 'columns' | 'simple' | 'centered'
  footerTone: 'dark' | 'brand' | 'muted' | 'default'
  font: 'modern' | 'editorial'
}
```

## Customizing the Carousel

### Change Rotation Speed
Edit `EldridgeSite.tsx`:
```tsx
<Carousel
  items={carouselImages.map((image) => ({ image }))}
  interval={3000}  // Change from 5000ms to 3000ms
  autoRotate={true}
/>
```

### Add Navigation Dots
```tsx
<Carousel
  items={carouselImages.map((image) => ({ image }))}
  interval={5000}
  autoRotate={true}
  showDots={true}        // Add dots
  showArrows={false}
/>
```

### Add Arrow Navigation
```tsx
<Carousel
  items={carouselImages.map((image) => ({ image }))}
  interval={5000}
  autoRotate={true}
  showDots={false}
  showArrows={true}      // Add arrows
/>
```

### Replace Placeholder Images
In `EldridgeSite.tsx`, update the carousel images array:

**Current (placeholder):**
```tsx
const carouselImages = [
  <div key="1" className="w-full h-full bg-gradient-to-br from-green-400 to-green-600">
    <MediaPlaceholder ratio="4/3" label="Farmer with tablet" />
  </div>,
  // ... more images
]
```

**With real images:**
```tsx
const carouselImages = [
  <img key="1" src="/images/farmer.jpg" alt="Farmer with tablet" className="w-full h-full object-cover" />,
  <img key="2" src="/images/entrepreneur.jpg" alt="Entrepreneur at work" className="w-full h-full object-cover" />,
  <img key="3" src="/images/education.jpg" alt="Financial education" className="w-full h-full object-cover" />,
]
```

## Hero Section Content

The hero section is split into two columns:

**Left Column:**
- Eyebrow: "Financial Inclusion for Africa"
- Headline: "Empowering Dreams Transforming Lives through Financial Inclusion"
- Description: Overview of Eldridge's mission
- CTA Buttons: "Start your journey" & "See our impact"
- Footnotes: Social proof (ratings, geographic reach)

**Right Column (Carousel):**
- 3 rotating images representing:
  1. Agriculture/farmer empowerment
  2. Entrepreneurship support
  3. Financial education

## Mobile Responsiveness

### Breakpoints Used
- **xs-sm** (< 640px): Mobile
- **sm-lg** (640px - 1024px): Tablet
- **lg+** (> 1024px): Desktop

### Mobile Hero Layout
```
┌─────────────────────┐
│   NAVBAR            │
├─────────────────────┤
│   CAROUSEL          │
│   (Full width)      │
├─────────────────────┤
│   TEXT              │
│   - Headline        │
│   - Description     │
│   - Buttons         │
├─────────────────────┤
│   CONTENT BELOW     │
└─────────────────────┘
```

### Desktop Hero Layout
```
┌──────────────────────────────────────┐
│   NAVBAR                             │
├──────────────────────────────────────┤
│  TEXT (50%)  │  CAROUSEL (50%)       │
│  - Headline  │  (rotating images)    │
│  - Desc      │  (3-4 aspect ratio)   │
│  - Buttons   │                       │
├──────────────────────────────────────┤
│   CONTENT BELOW                      │
└──────────────────────────────────────┘
```

## Page Structure

The Eldridge site includes these sections:

1. **Announcement Bar**: News/updates
2. **Navbar**: Navigation with dropdown menus
3. **Hero Section**: Split layout with carousel
4. **Logo Cloud**: Trusted partners (marquee scroll)
5. **Services**: Feature grid (6 cards)
6. **Impact**: Feature rows (2 sections)
7. **Stats Band**: Key metrics
8. **Our Approach**: 4-step process
9. **Client Stories**: Testimonials (3)
10. **Pricing**: 3 tier pricing table
11. **Team Grid**: 4 team members
12. **Blog Cards**: 3 latest articles
13. **FAQ**: 5 common questions
14. **CTA Band**: Final call-to-action
15. **Contact Section**: Contact form + details
16. **Footer**: 3-column layout + newsletter

## Color Palette Reference

```
Primary (Blue): #2563eb
  Light: #3b82f6, #60a5fa, #93c5fd
  Dark: #1e40af, #1e3a8a

Secondary (Green): #16a34a
  Light: #22c55e, #4ade80, #86efac
  Dark: #15803d, #166534

Accents:
  Purple: #a855f7
  Amber: #f59e0b
  Red: #ef4444

Neutrals:
  White: #ffffff
  Gray-50: #f9fafb
  Gray-100: #f3f4f6
  Gray-500: #6b7280
  Gray-900: #111827
  Black: #000000
```

## Typography Hierarchy

```
Headline (h1): 48px - 56px
Subheading (h2): 32px - 40px
Section Title (h3): 24px - 28px
Body: 16px - 18px
Small: 12px - 14px
```

## Accessibility Features

✅ Semantic HTML
✅ ARIA labels for carousel controls
✅ Keyboard navigation support
✅ Color contrast compliance (WCAG AA)
✅ Focus visible states
✅ Reduced motion preferences
✅ Alt text for images

## Performance Optimization

✅ CSS transitions (GPU accelerated)
✅ Lazy fade without full re-renders
✅ Minimal JavaScript overhead
✅ Image optimization ready
✅ 60fps animation target

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile Safari 14+
- Chrome Mobile 90+

## Troubleshooting

### Carousel Not Rotating
- Check `autoRotate={true}` prop
- Verify `interval` is set (default: 5000ms)
- Check browser console for errors

### Images Not Displaying
- Verify image paths are correct
- Check image file exists in public folder
- Ensure alt text is set

### Styling Issues
- Clear browser cache (Ctrl+Shift+Delete)
- Rebuild CSS: `npm run build`
- Check theme colors are applied

## Development Workflow

1. **Create a new branch**:
   ```bash
   git checkout -b feature/carousel-updates
   ```

2. **Make changes** to EldridgeSite.tsx or Carousel.tsx

3. **Test locally**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Commit and push**:
   ```bash
   git add .
   git commit -m "Update carousel configuration"
   git push origin feature/carousel-updates
   ```

## Related Documentation

- [Carousel Component Details](./CAROUSEL_DOCUMENTATION.md)
- [Package README](./packages/ui/README.md)
- [Website App README](./apps/website/README.md)

## Support & Contact

For questions about the carousel or theme implementation:
- Check the documentation files first
- Review the component source code
- Test in the browser's developer tools
- Create a GitHub issue if needed

---

**Last Updated**: December 8, 2026
**Version**: 1.0
