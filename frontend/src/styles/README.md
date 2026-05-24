# TruthLens AI - Modern UI Design System

## 📋 Overview

Your TruthLens AI frontend has been completely redesigned with a modern, professional UI using a beautiful **bluish-purplish gradient theme**. The design is inspired by premium SaaS products like Notion, Stripe, and Linear.

## 🎨 Design System

### Color Palette

**Primary Gradient:**
- Indigo: `#6366f1`
- Violet: `#a855f7`
- Blue: `#3b82f6`

**Semantics:**
- Success: `#10b981` (green)
- Warning: `#f59e0b` (amber)
- Danger: `#ef4444` (red)
- Info: `#3b82f6` (blue)

**Neutrals:**
- Gray 50-900 for text and backgrounds

### CSS Structure

**CSS Files Location:** `frontend/src/styles/`

1. **globals.css** - Global styles, variables, typography, utilities
2. **pages.css** - Page-specific styles (auth, dashboard, evaluation, results)
3. **navbar.css** - Navbar component styles

**How to Import:**
```javascript
// frontend/src/main.jsx
import "./styles/globals.css";
import "./styles/pages.css";
import "./styles/navbar.css";
```

✅ **Already imported in main.jsx**

## 🎯 Component Classes

### Buttons

```html
<!-- Primary Button (Gradient) -->
<button class="btn btn-primary">Click Me</button>

<!-- Secondary Button (Outlined) -->
<button class="btn btn-secondary">Click Me</button>

<!-- Outline Button -->
<button class="btn btn-outline">Click Me</button>

<!-- Size Variants -->
<button class="btn btn-sm">Small</button>
<button class="btn btn-lg">Large</button>
```

### Inputs

```html
<input class="input" type="email" placeholder="your@email.com" />
<textarea class="textarea" placeholder="Your message..."></textarea>
<select class="select">
  <option>Choose one</option>
</select>
```

### Cards

```html
<div class="card">
  <h3>Card Title</h3>
  <p>Card content goes here</p>
</div>

<!-- Interactive Card -->
<div class="card card-interactive">
  Click me!
</div>
```

### Badges

```html
<span class="badge badge-primary">Primary</span>
<span class="badge badge-success">Success</span>
<span class="badge badge-warning">Warning</span>
<span class="badge badge-danger">Danger</span>
```

### Alerts

```html
<div class="alert alert-success">Success message</div>
<div class="alert alert-warning">Warning message</div>
<div class="alert alert-danger">Error message</div>
<div class="alert alert-info">Info message</div>
```

### Utilities

```html
<!-- Flexbox -->
<div class="flex"><!-- Flex row --></div>
<div class="flex-col"><!-- Flex column --></div>
<div class="flex-center"><!-- Centered flex --></div>
<div class="flex-between"><!-- Space between --></div>

<!-- Grid -->
<div class="grid"><!-- Auto-fit grid --></div>
<div class="grid-2"><!-- 2 columns --></div>
<div class="grid-3"><!-- 3 columns --></div>

<!-- Spacing -->
<div class="gap-md mb-lg p-xl"><!-- Utilities --></div>

<!-- Text -->
<p class="text-center text-lg font-semibold">Text</p>
```

## 📄 Updated Pages

### ✅ Login Page
- Modern gradient card design
- Smooth animations
- Better form inputs with focus states
- Error messages with animations
- Full responsive support

### ✅ Register Page
- Same modern design as Login
- Form validation styling
- Clean label hierarchy

### ✅ Dashboard
- Modern history list layout
- Risk level badges with color coding
- Empty state placeholder
- Smooth hover effects
- Refresh button

### ✅ Evaluation Runner
- Modern card layout
- Input with gradient button
- Loading spinner
- Risk level preview cards

### ✅ Results Page
- Beautiful header with risk badge
- Question display card
- Summary statistics grid
- Response cards with "best" highlight
- Detailed scores breakdown
- Action buttons (evaluate another, back)

### ✅ Navbar
- Modern gradient branding
- Navigation links with underline animation
- User avatar with initials
- Logout button
- Sticky positioning
- Mobile responsive

## 🎬 Animations & Transitions

All components include smooth transitions:
- **Fast:** 0.15s (subtle interactions)
- **Base:** 0.2s (standard transitions)
- **Slow:** 0.3s (important changes)

Animations include:
- Button hover (lift effect)
- Input focus (glow effect)
- Card hover (shadow increase)
- Link underline (animated)
- Loading spinner
- Shake animation for errors
- Slide-up for modals

## 📱 Responsive Design

All components are fully responsive:
- **Desktop:** Full layout with optimal spacing
- **Tablet:** Adjusted grid columns
- **Mobile:** Single column, optimized touch targets

Media Query: `@media (max-width: 768px)`

## 🔧 Usage Examples

### In React Components

```jsx
// Login Component
<div className="auth-wrapper">
  <div className="auth-card">
    <h1 className="auth-title">Login</h1>
    <input className="auth-input" type="email" />
    <button className="auth-button" type="submit">Sign In</button>
  </div>
</div>

// Dashboard
<div className="dashboard-wrapper">
  <div className="container">
    <h1>Dashboard</h1>
    <div className="history-list">
      {/* Items */}
    </div>
  </div>
</div>

// Buttons
<button className="btn btn-primary">Primary</button>
<button className="btn btn-secondary">Secondary</button>

// Info Cards
<div className="alert alert-info">Information</div>
<div className="card">Content</div>
```

## 🎨 CSS Variables

All colors and spacing use CSS variables. Customize in `globals.css`:

```css
:root {
  --color-indigo: #6366f1;
  --color-violet: #a855f7;
  --space-lg: 16px;
  --font-size-lg: 16px;
  /* ... more variables ... */
}
```

## ✨ Key Features

✅ **Modern Gradient Theme** - Bluish-purplish primary colors  
✅ **Smooth Animations** - Transitions on all interactions  
✅ **Focus States** - Visible focus indicators for accessibility  
✅ **Hover Effects** - Lift, shadow, and color changes  
✅ **Loading States** - Spinner animation  
✅ **Error Handling** - Styled error messages with animations  
✅ **Responsive** - Works on all screen sizes  
✅ **Accessible** - Proper contrast and semantic HTML  
✅ **No Tailwind** - Pure CSS with custom utilities  
✅ **Clean Code** - Well-organized and documented  

## 🚀 Getting Started

1. CSS files are already imported in `main.jsx`
2. Use class names in your components (examples above)
3. All styling is centralized in `/src/styles/`
4. No additional npm packages needed

## 📝 Notes

- All inline styles in components have been converted to CSS classes
- Components maintain full functionality
- Design system is extensible for future components
- Colors follow WCAG accessibility guidelines
- Typography uses system fonts for optimal performance

## 🎯 File Structure

```
frontend/src/
├── styles/
│   ├── globals.css      ← Global styles & variables
│   ├── pages.css        ← Page-specific styles
│   └── navbar.css       ← Navbar styles
├── pages/
│   ├── Login.jsx        ← ✅ Modern design
│   ├── Register.jsx     ← ✅ Modern design
│   ├── Dashboard.jsx    ← ✅ Modern design
│   ├── EvaluationRunner.jsx ← ✅ Modern design
│   └── Results.jsx      ← ✅ Modern design
├── components/
│   ├── Navbar.jsx       ← ✅ Modern design
│   ├── EvalCard.jsx     ← ✅ Updated
│   └── ProtectedRoute.jsx ← No changes needed
└── main.jsx             ← ✅ Imports CSS files
```

---

**Design System Version:** 1.0  
**Last Updated:** 2026-04-21  
**Theme:** Bluish-Purplish Gradient (Modern SaaS Style)
