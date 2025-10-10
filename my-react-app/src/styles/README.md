# Font System Documentation

## Overview
This document describes the unified font system implemented across the React webapp. The system uses CSS custom properties (variables) to ensure consistent typography throughout the application.

## Font Family
The primary font family is **Inter**, with fallbacks to system fonts:
```css
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
```

## Font Weights
```css
--font-weight-light: 300;     /* Light text */
--font-weight-regular: 400;   /* Normal text */
--font-weight-medium: 500;    /* Medium emphasis */
--font-weight-semibold: 600;  /* Strong emphasis */
--font-weight-bold: 700;      /* Bold text */
```

## Font Sizes
```css
--font-size-xs: 0.75rem;    /* 12px - Small labels, captions */
--font-size-sm: 0.875rem;   /* 14px - Secondary text, subtitles */
--font-size-base: 1rem;     /* 16px - Body text, buttons */
--font-size-lg: 1.125rem;   /* 18px - Large body text */
--font-size-xl: 1.25rem;    /* 20px - Small headings */
--font-size-2xl: 1.5rem;    /* 24px - Medium headings */
--font-size-3xl: 1.875rem;  /* 30px - Large headings */
--font-size-4xl: 2.25rem;   /* 36px - Extra large headings */
```

## Line Heights
```css
--line-height-tight: 1.25;   /* For headings */
--line-height-normal: 1.5;   /* For body text */
--line-height-relaxed: 1.75; /* For long-form content */
```

## Usage Examples

### In CSS Files
```css
.my-heading {
  font-family: var(--font-primary);
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
}
```

### In React Inline Styles
```javascript
const styles = {
  title: {
    fontSize: 'var(--font-size-2xl)',
    fontWeight: 'var(--font-weight-semibold)',
    lineHeight: 'var(--line-height-tight)',
  }
};
```

### Using Utility Classes
```html
<h1 class="text-2xl font-semibold">My Heading</h1>
<p class="text-base font-regular">Body text content</p>
<span class="text-sm font-medium">Secondary information</span>
```

## Utility Classes Available

### Font Weights
- `.font-light` - Light weight (300)
- `.font-regular` - Regular weight (400)
- `.font-medium` - Medium weight (500)
- `.font-semibold` - Semibold weight (600)
- `.font-bold` - Bold weight (700)

### Font Sizes
- `.text-xs` - Extra small (12px)
- `.text-sm` - Small (14px)
- `.text-base` - Base size (16px)
- `.text-lg` - Large (18px)
- `.text-xl` - Extra large (20px)
- `.text-2xl` - 2X large (24px)
- `.text-3xl` - 3X large (30px)
- `.text-4xl` - 4X large (36px)

## Component-Specific Classes

### Headers
- `.header-title` - Main header titles
- `.header-subtitle` - Header subtitles

### Cards and Content
- `.welcome-title` - Welcome section titles
- `.card-title` - Card component titles

### Forms
- `.form-label` - Form field labels
- `.form-input` - Form input styling
- `.button-text` - Button text styling

## Responsive Design
The font system includes responsive breakpoints:

### Tablet (768px and below)
- Large headings are scaled down appropriately
- `--font-size-4xl` becomes 30px instead of 36px

### Mobile (480px and below)
- Further scaling for better mobile readability
- `--font-size-4xl` becomes 24px

## Implementation Status

### ✅ Updated Files
- `src/styles/fonts.css` - Main font system
- `src/main.jsx` - Font imports
- `src/style.css` - Global styles updated
- `src/components/Welcome.css` - Welcome component
- `src/components/Login.jsx` - Login component
- `src/components/StudentHome.jsx` - Student home component

### 🔄 Files That May Need Updates
Other component files may still have hardcoded font properties. To update them:

1. Replace hardcoded `fontFamily` with CSS variables
2. Replace hardcoded `fontSize` with CSS variables
3. Replace hardcoded `fontWeight` with CSS variables
4. Use the utility classes where appropriate

## Best Practices

1. **Always use CSS variables** instead of hardcoded font properties
2. **Use semantic font weights** (e.g., semibold for headings, regular for body)
3. **Choose appropriate line heights** (tight for headings, normal for body)
4. **Test on different screen sizes** to ensure readability
5. **Use utility classes** when possible for consistency

## Maintenance

To modify the font system:

1. Update variables in `src/styles/fonts.css`
2. Changes will automatically apply across the entire application
3. Test thoroughly on all components and screen sizes
4. Update this documentation if adding new variables or classes

## Browser Support

The font system uses:
- CSS Custom Properties (supported in all modern browsers)
- Google Fonts (Inter) with system font fallbacks
- Standard CSS font properties

Fallback fonts ensure compatibility with older browsers that may not load Google Fonts.
