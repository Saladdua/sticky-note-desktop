# Sticky Notes Desktop Design System

A warm, minimal design system optimized for desktop note-taking and productivity.

## Color Palette

### Core Colors
```css
/* Primary - Warm Yellow (like classic sticky notes) */
--primary-50: #fffbeb
--primary-100: #fef3c7
--primary-200: #fde68a
--primary-300: #fcd34d
--primary-400: #fbbf24
--primary-500: #f59e0b  /* Main sticky note color */
--primary-600: #d97706
--primary-700: #b45309
--primary-800: #92400e
--primary-900: #78350f

/* Neutral - Warm grays for text and backgrounds */
--neutral-50: #fafaf9
--neutral-100: #f5f5f4
--neutral-200: #e7e5e4
--neutral-300: #d6d3d1
--neutral-400: #a8a29e
--neutral-500: #78716c
--neutral-600: #57534e
--neutral-700: #44403c
--neutral-800: #292524
--neutral-900: #1c1917

/* Semantic Colors */
--success: #16a34a
--warning: #ea580c
--error: #dc2626
--info: #2563eb

/* Note Colors - Different sticky note colors */
--note-yellow: #fef3c7
--note-pink: #fce7f3
--note-green: #dcfce7
--note-blue: #dbeafe
--note-purple: #e9d5ff
--note-orange: #fed7aa
```

### Usage Guidelines
- Use `primary-500` (#f59e0b) for the default sticky note color
- Use `neutral-800` (#292524) for primary text
- Use `neutral-600` (#57534e) for secondary text
- Use `neutral-100` (#f5f5f4) for app background

## Typography

### Font Family
```css
/* Primary font stack */
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif

/* Monospace for code/technical content */
font-family: "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, monospace
```

### Font Scale
```css
/* Display */
.text-display: 2.25rem / 36px, weight: 700, line-height: 1.2
.text-title: 1.875rem / 30px, weight: 600, line-height: 1.2

/* Headings */
.text-h1: 1.5rem / 24px, weight: 600, line-height: 1.3
.text-h2: 1.25rem / 20px, weight: 600, line-height: 1.3
.text-h3: 1.125rem / 18px, weight: 600, line-height: 1.4

/* Body */
.text-body-large: 1rem / 16px, weight: 400, line-height: 1.5
.text-body: 0.875rem / 14px, weight: 400, line-height: 1.5
.text-small: 0.75rem / 12px, weight: 400, line-height: 1.4

/* Note content - optimized for readability */
.text-note: 0.875rem / 14px, weight: 400, line-height: 1.6
```

## Spacing Scale

```css
/* Consistent 8px base scale */
--space-1: 0.25rem   /* 4px */
--space-2: 0.5rem    /* 8px */
--space-3: 0.75rem   /* 12px */
--space-4: 1rem      /* 16px */
--space-5: 1.25rem   /* 20px */
--space-6: 1.5rem    /* 24px */
--space-8: 2rem      /* 32px */
--space-10: 2.5rem   /* 40px */
--space-12: 3rem     /* 48px */
--space-16: 4rem     /* 64px */
```

## Components

### Sticky Note Card
```jsx
// Default sticky note
<div className="bg-primary-200 border border-primary-300 rounded-lg shadow-md p-4 w-64 h-64 resize-none">
  <textarea 
    className="w-full h-full bg-transparent border-none outline-none text-note text-neutral-800 placeholder-neutral-500 resize-none"
    placeholder="Type your note here..."
  />
</div>

// Colored variants
<div className="bg-note-pink border-pink-200 ...">  // Pink note
<div className="bg-note-green border-green-200 ...">  // Green note
<div className="bg-note-blue border-blue-200 ...">  // Blue note
```

### Buttons
```jsx
// Primary button
<button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md font-medium transition-colors">
  Create Note
</button>

// Secondary button
<button className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2 rounded-md font-medium transition-colors border border-neutral-300">
  Cancel
</button>

// Icon button
<button className="p-2 rounded-md hover:bg-neutral-100 text-neutral-600 transition-colors">
  <Icon size={20} />
</button>
```

### Input Fields
```jsx
<input 
  className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
  placeholder="Search notes..."
/>
```

## Shadows & Elevation

```css
/* Card shadows */
.shadow-note: 0 2px 8px rgba(0, 0, 0, 0.1)
.shadow-note-hover: 0 4px 12px rgba(0, 0, 0, 0.15)
.shadow-note-drag: 0 8px 24px rgba(0, 0, 0, 0.2)

/* App shadows */
.shadow-app: 0 0 0 1px rgba(0, 0, 0, 0.05), 0 4px 12px rgba(0, 0, 0, 0.1)
```

## Border Radius

```css
--radius-sm: 0.25rem   /* 4px */
--radius-md: 0.375rem  /* 6px */
--radius-lg: 0.5rem    /* 8px */
--radius-xl: 0.75rem   /* 12px */
```

## Layout Guidelines

### Sticky Note Sizing
- **Default size**: 256px × 256px (16rem × 16rem)
- **Minimum size**: 128px × 128px (8rem × 8rem)  
- **Maximum size**: 512px × 512px (32rem × 32rem)
- **Resize increments**: 32px steps

### Grid & Positioning
- Use 8px grid for snap-to-grid positioning
- 16px minimum spacing between notes
- 24px padding from screen edges

## Interactive States

### Hover States
- Notes: Slight shadow increase + border color change
- Buttons: Background color darkening
- Icons: Background color lightening

### Focus States  
- All interactive elements must have visible focus rings
- Use `ring-2 ring-primary-500` for focus states

### Active/Selected States
- Selected notes: Add `ring-2 ring-primary-500` border
- Dragging: Increase shadow and slight opacity reduction

## Accessibility Requirements

### Color Contrast
- Text on note backgrounds: Minimum 4.5:1 contrast ratio
- Interactive elements: Minimum 3:1 contrast ratio

### Interactive Elements
- Minimum 44px touch target size
- Keyboard navigation support
- Screen reader friendly labels

## Do's and Don'ts

### Do's ✅
- Use the provided color tokens consistently
- Maintain the warm, friendly aesthetic
- Keep note content readable with proper contrast
- Use consistent spacing from the 8px scale
- Make all interactions feel smooth and responsive

### Don'ts ❌  
- Don't use arbitrary colors outside the palette
- Don't make text too small (minimum 12px)
- Don't use harsh, bright colors for note backgrounds
- Don't forget hover and focus states
- Don't make clickable areas too small

## Tailwind CSS Tokens

Add these to your `tailwind.config.js`:

```js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 
          300: '#fcd34d', 400: '#fbbf24', 500: '#f59e0b',
          600: '#d97706', 700: '#b45309', 800: '#92400e', 900: '#78350f'
        },
        neutral: {
          50: '#fafaf9', 100: '#f5f5f4', 200: '#e7e5e4',
          300: '#d6d3d1', 400: '#a8a29e', 500: '#78716c',
          600: '#57534e', 700: '#44403c', 800: '#292524', 900: '#1c1917'
        },
        note: {
          yellow: '#fef3c7', pink: '#fce7f3', green: '#dcfce7',
          blue: '#dbeafe', purple: '#e9d5ff', orange: '#fed7aa'
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']
      },
      fontSize: {
        'note': ['0.875rem', { lineHeight: '1.6' }]
      }
    }
  }
}
```