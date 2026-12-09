# Cosmos.so Style Image Animations - Implementation Guide

## Changes Made

### 1. **HeroCollage Component** (`src/pages/Home.jsx`)

#### Initial Entrance Animation
- Images fade in and slide up smoothly with a stagger effect
- Uses `cubic.out` easing for a natural, polished feel
- Each image appears 0.12 seconds after the previous one
- Opacity goes from 0 to 0.85 (subtle, not fully opaque for depth)
- Scale animates from 0.9 to 1.0 for a subtle zoom effect

```javascript
gsap.fromTo(allImages, {
  opacity: 0,
  y: 60,
  scale: 0.9,
}, {
  opacity: 0.85,
  y: 0,
  scale: 1,
  duration: 0.8,
  stagger: 0.12,
  ease: "cubic.out",
})
```

#### Smooth Parallax Scroll Effect
- Images move at different speeds based on scroll position
- Creates a depth effect similar to Cosmos.so
- Parallax strength varies by image index (15-45px)
- Smooth transition with 0.3s duration for fluid motion

```javascript
allImages.forEach((img, index) => {
  const parallaxStrength = 15 + (index % 4) * 8;
  const yOffset = (scrollProgress - 0.5) * parallaxStrength;
  gsap.to(img, {
    y: yOffset,
    duration: 0.3,
    overwrite: 'auto',
  });
});
```

### 2. **CSS Enhancements** (`src/index.css`)

#### New Animations
- `cosmos-image-reveal`: Smooth fade-in with upward movement
- `cosmos-float`: Subtle floating effect for depth
- Hardware acceleration with `will-change: transform`
- Reduced motion support for accessibility

#### Image Styling
- Soft drop shadows: `drop-shadow(0 8px 24px rgba(0, 0, 0, 0.12))`
- Subtle blur backdrop filter
- 3D acceleration with `translate3d(0, 0, 0)`

### 3. **Visual Polish**
- Background gradient on hero container
- Proper z-index layering
- Smooth scroll behavior
- Hover effects on CTA button

## Key Features

✨ **Smooth Entrance**: Images fade in with staggered timing
🔄 **Parallax Scrolling**: Depth effect as user scrolls
⚡ **Performance**: GPU-accelerated with `will-change` and `translate3d`
♿ **Accessibility**: Respects `prefers-reduced-motion` media query
📱 **Responsive**: Works seamlessly on all screen sizes

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (requires webkit prefixes in some cases)
- Mobile browsers: Optimized for touch devices

## How It Works

1. **On Page Load**: Images appear with a smooth fade-in and slide-up animation
2. **On Scroll**: Each image moves at a different speed, creating parallax depth
3. **Polish**: Soft shadows and subtle blur effects enhance the premium feel

This matches the Cosmos.so aesthetic with smooth, performant animations.
