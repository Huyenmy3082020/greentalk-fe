# Theme Configuration Guide

## Overview

This project uses a comprehensive theme system built on CSS custom properties (CSS variables) and Tailwind CSS. All colors, spacing, and design tokens are centralized for easy maintenance and updates.

## File Structure

```
src/styles/
├── index.css       # Main stylesheet, imports all other files
├── theme.css       # Color and design token definitions
└── fonts.css       # Font face declarations
```

## Color System

### Color Naming Convention

Colors follow a semantic naming system where each color has a specific purpose:

#### 1. Base Colors

- **`--background`**: Main page background
- **`--foreground`**: Primary text color

#### 2. Surface Colors

- **`--card`**: Card/panel backgrounds
- **`--card-foreground`**: Text inside cards
- **`--popover`**: Dropdown/modal backgrounds
- **`--popover-foreground`**: Text inside popovers

#### 3. Semantic Colors

- **`--primary`**: Main brand color (buttons, links, active states)
- **`--primary-foreground`**: Text on primary backgrounds
- **`--secondary`**: Secondary actions
- **`--secondary-foreground`**: Text on secondary backgrounds
- **`--accent`**: Highlights and emphasis
- **`--accent-foreground`**: Text on accent backgrounds
- **`--destructive`**: Error states, delete actions

#### 4. Neutral Colors

- **`--muted`**: Subtle backgrounds (disabled states)
- **`--muted-foreground`**: Secondary text (placeholders, hints)
- **`--border`**: Border color
- **`--input`**: Input field background
- **`--ring`**: Focus ring color

#### 5. Chart Colors

- **`--chart-1`** through **`--chart-5`**: Predefined colors for data visualization

#### 6. Sidebar Colors

- **`--sidebar-*`**: Colors specific to sidebar navigation

## Color Format: OKLCH

All colors use the OKLCH color space format: `oklch(lightness chroma hue)`

### Why OKLCH?

- **Perceptual uniformity**: Colors appear more consistent across the spectrum
- **Better gradients**: Smoother color transitions
- **Accessibility**: Easier to maintain contrast ratios

### OKLCH Values Explained

- **Lightness**: `0-1` (0 = black, 1 = white)
- **Chroma**: `0-0.4` (0 = grayscale, higher = more saturated)
- **Hue**: `0-360` (position on color wheel)

### Example

```css
--primary: oklch(0.5 0.2 180);
/*           │    │   │   └─ Hue: 180° (cyan)
             │    │   └───── Chroma: 0.2 (moderate saturation)
             │    └───────── Lightness: 0.5 (medium)
             └─────────────── OKLCH color space
*/
```

## How to Update Colors

### Step 1: Get Colors from Designer

Request from designer:

- ✅ Color values (hex, RGB, or OKLCH preferred)
- ✅ Light mode and dark mode variants
- ✅ Semantic mapping (which color = primary, secondary, etc.)
- ✅ Accessibility contrast verification (WCAG AA: 4.5:1 for text)

### Step 2: Convert to OKLCH (if needed)

If designer provides hex/RGB:

1. Use online converter: https://oklch.com/
2. Or use design tool (Figma, Sketch) that supports OKLCH
3. Or use CSS `color()` function: `color(display-p3 0.5 0.2 0.8)`

### Step 3: Update Theme File

Edit `src/styles/theme.css`:

```css
:root {
  /* Update light mode primary color */
  --primary: oklch(0.5 0.2 180); /* Your brand color */
}

.dark {
  /* Update dark mode primary color */
  --primary: oklch(0.8 0.2 180); /* Lighter variant for dark mode */
}
```

### Step 4: Verify Contrast

Ensure colors meet accessibility standards:

- **Normal text**: 4.5:1 contrast ratio minimum
- **Large text**: 3:1 contrast ratio minimum
- **UI components**: 3:1 contrast ratio minimum

Use tools:

- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Contrast Ratio Calculator](https://contrast-ratio.com/)

### Step 5: Test

1. Test in both light and dark modes
2. Check all components using the updated color
3. Verify accessibility with screen readers
4. Test on different devices and browsers

## Using Colors in Components

### Tailwind Utilities

Colors are automatically available as Tailwind utilities:

```tsx
// Background colors
<div className="bg-primary">Primary background</div>
<div className="bg-secondary">Secondary background</div>

// Text colors
<p className="text-foreground">Main text</p>
<p className="text-muted-foreground">Muted text</p>

// Border colors
<div className="border border-border">Bordered element</div>

// Focus rings
<button className="focus-visible:ring-ring">Focusable button</button>
```

### Direct CSS Variables

You can also use CSS variables directly:

```css
.custom-element {
  background-color: var(--primary);
  color: var(--primary-foreground);
  border: 1px solid var(--border);
}
```

### In React Components

```tsx
<div style={{ backgroundColor: "var(--primary)" }}>Content</div>
```

## Common Color Updates

### Updating Brand Colors

1. Open `src/styles/theme.css`
2. Find `--primary` in `:root` section
3. Replace with your brand color in OKLCH format
4. Update `--primary` in `.dark` section for dark mode
5. Test all components using primary color

### Adding New Colors

1. Add variable to `:root` in `theme.css`:

   ```css
   --custom-color: oklch(0.5 0.2 180);
   ```

2. Add mapping in `index.css` `@theme` block:

   ```css
   --color-custom-color: var(--custom-color);
   ```

3. Use in components:
   ```tsx
   <div className="bg-custom-color">Content</div>
   ```

### Updating Chart Colors

Chart colors should be:

- Distinct from each other
- Colorblind-friendly
- Visible in both light and dark modes

Update `--chart-1` through `--chart-5` in both `:root` and `.dark` sections.

## Radius Tokens

Border radius values are calculated from a base value:

```css
--radius: 0.625rem; /* 10px - base radius */

/* Derived values */
--radius-sm: calc(var(--radius) - 4px); /* 6px */
--radius-md: calc(var(--radius) - 2px); /* 8px */
--radius-lg: var(--radius); /* 10px */
--radius-xl: calc(var(--radius) + 4px); /* 14px */
```

Usage in Tailwind:

```tsx
<div className="rounded-sm">Small radius</div>
<div className="rounded-md">Medium radius</div>
<div className="rounded-lg">Large radius</div>
<div className="rounded-xl">Extra large radius</div>
```

## Dark Mode

Dark mode is automatically handled through the `.dark` class selector. The theme system provides separate color definitions for dark mode that maintain proper contrast and readability.

### Enabling Dark Mode

Dark mode is typically controlled by a theme provider (e.g., `next-themes`). The `.dark` class is added to the root element when dark mode is active.

### Dark Mode Best Practices

1. **Always update both modes**: When updating a color, update both `:root` and `.dark`
2. **Test contrast**: Dark mode may need different lightness values
3. **Consider brightness**: Dark mode backgrounds should be dark but not pure black
4. **Maintain hierarchy**: Visual hierarchy should work in both modes

## Troubleshooting

### Colors Not Updating

1. **Check file location**: Ensure you're editing `src/styles/theme.css`
2. **Clear cache**: Restart dev server and clear browser cache
3. **Check Tailwind**: Ensure `@theme` block in `index.css` maps the variable
4. **Verify syntax**: OKLCH values must be valid

### Contrast Issues

1. **Use contrast checker**: Verify ratios meet WCAG standards
2. **Adjust lightness**: Increase/decrease lightness for better contrast
3. **Test with screen readers**: Ensure colors work for all users

### Dark Mode Not Working

1. **Check class**: Ensure `.dark` class is on root element
2. **Verify variables**: Check that `.dark` section has all color definitions
3. **Test toggle**: Verify theme toggle is working correctly

## Resources

- [OKLCH Color Picker](https://oklch.com/)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Tailwind CSS Custom Properties](https://tailwindcss.com/docs/customizing-colors)
- [WCAG Contrast Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)

## Quick Reference

### Most Common Updates

| What to Update      | File                      | Variable       | Location            |
| ------------------- | ------------------------- | -------------- | ------------------- |
| Brand primary color | `theme.css`               | `--primary`    | `:root` and `.dark` |
| Background color    | `theme.css`               | `--background` | `:root` and `.dark` |
| Text color          | `theme.css`               | `--foreground` | `:root` and `.dark` |
| Border radius       | `theme.css`               | `--radius`     | `:root`             |
| Add new color       | `theme.css` + `index.css` | `--custom-*`   | Both files          |

### Color Conversion

**Hex to OKLCH:**

1. Use https://oklch.com/
2. Enter hex value
3. Copy OKLCH value

**RGB to OKLCH:**

1. Convert RGB to OKLCH using online tool
2. Or use CSS: `oklch(from rgb(r g b) l c h)`

---

**Last Updated**: 2025-12-18
**Maintained By**: Development Team
