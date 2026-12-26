# Eldridge Finance Site with Carousel Implementation

## Overview

This documentation covers the implementation of a carousel/slider component for the Eldridge Finance website, including theme configuration and integration.

## Carousel Component

### Location
`packages/ui/src/components/site/Carousel.tsx`

### Features
- **Auto-rotation**: Automatically cycles through images at configurable intervals (default: 5000ms)
- **Smooth transitions**: CSS fade transitions between slides (700ms duration)
- **Hover pause**: Carousel pauses when user hovers over it
- **Navigation controls**: Optional dots and arrow buttons for manual navigation
- **Responsive**: Maintains aspect ratio and adapts to mobile screens

### Usage

```tsx
import { Carousel } from '@thepoet21/ui'

const images = [
  { image: <img src="image1.jpg" alt="Image 1" /> },
  { image: <img src="image2.jpg" alt="Image 2" /> },
  { image: <img src="image3.jpg" alt="Image 3" /> },
]

<Carousel
  items={images}
  interval={5000}
  autoRotate={true}
  showDots={false}
  showArrows={false}
/>
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `{ image: ReactNode; alt?: string }[]` | Required | Array of slides to display |
| `interval` | `number` | `5000` | Time between slides in milliseconds |
| `autoRotate` | `boolean` | `true` | Enable automatic rotation |
| `showDots` | `boolean` | `false` | Show navigation dots |
| `showArrows` | `boolean` | `false` | Show previous/next arrows |
| `className` | `string` | - | Additional CSS classes |

## Eldridge Site Integration

### Location
`apps/website/src/EldridgeSite.tsx`

### Theme Configuration

The Eldridge site uses a split-layout hero with the carousel positioned on the right side:

```tsx
const heroMedia = design.hero === 'split' ? (
  <div className="flex flex-col gap-4">
    <Carousel
      items={carouselImages.map((image) => ({ image }))}
      interval={5000}
      autoRotate={true}
      showDots={false}
      showArrows={false}
    />
  </div>
) : undefined
```

### Design System Variables

The carousel respects the site's color theme through CSS variables:
- `--poet-primary`: Primary accent color
- `--poet-surface`: Background surface color
- `--poet-line`: Border/divider color

### Customization Options

#### 1. Colors
Modify via the PoetProvider theme:

```tsx
const theme: PoetTheme = {
  ...presets[preset],
  primary: '#1e40af',  // Blue
  // ... other colors
}
```

#### 2. Transitions
Adjust carousel fade speed in Carousel.tsx:
```tsx
className="transition-opacity duration-700"  // Change duration-700
```

#### 3. Layout
Modify hero variant in SiteDesign:
```tsx
hero: 'split'  // 'centered' | 'split' | 'background' | 'minimal'
```

## Integration with Design Customizer

The site includes a Customizer component for real-time theme changes:

```tsx
<Customizer
  preset={preset}
  onPreset={setPreset}
  design={design}
  onDesign={setDesign}
/>
```

### Available Presets
- `default`: Light gray
- `blue`: Primary blue
- `brand`: Brand colors
- `dark`: Dark mode
- `muted`: Soft tones

## Mobile Responsiveness

The carousel is fully responsive:

### Desktop (lg+)
- Full width with rounded corners
- 4:3 aspect ratio
- Text on left, carousel on right

### Tablet (sm-lg)
- 4:3 aspect ratio maintained
- Stacked layout with proper spacing

### Mobile (xs-sm)
- Full-width carousel
- Stack below text content
- Touch-friendly controls

## Image Placeholder

For development, the carousel uses `MediaPlaceholder` components with gradient backgrounds:

```tsx
<div className="bg-gradient-to-br from-green-400 to-green-600">
  <MediaPlaceholder ratio="4/3" label="Farmer with tablet" />
</div>
```

Replace with actual images:
```tsx
<img
  src="/images/eldridge-01.jpg"
  alt="Farmer with tablet"
  className="w-full h-full object-cover"
/>
```

## Accessibility Features

- Semantic HTML with proper `<button>` elements
- ARIA labels for navigation
- Keyboard navigation support (arrow buttons)
- Pause on hover to allow reading
- Alternative text for screen readers

## Performance Considerations

- Carousel uses CSS transitions (GPU-accelerated)
- Lazy fade without full DOM re-renders
- Minimal JavaScript for state management
- Optimized for 60fps animations

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

1. **Swipe/Touch Support**: Add swipe gestures for mobile
2. **Keyboard Navigation**: Add arrow key support
3. **Image Lazy Loading**: Load next image before display
4. **Video Support**: Extend carousel for video content
5. **Analytics Integration**: Track carousel interactions
6. **Custom Controls**: Allow custom navigation UI
7. **Parallax Effect**: Add depth effects on transitions

## Testing

To test the carousel:

1. **Auto-rotation**: Verify images change every 5 seconds
2. **Hover pause**: Mouse over carousel, verify animation stops
3. **Navigation**: Click dots/arrows, verify correct slide shows
4. **Mobile**: Test on mobile device, verify full-width display
5. **Performance**: Check for smooth 60fps animations

## Deployment

Build and deploy normally:
```bash
npm run build
npm run deploy
```

The carousel is included in the standard build output with no special configuration needed.
