# KEP Software Design Guidelines

## Design Approach
**Design System Approach**: Adapting Material Design principles with custom branding inspired by the Preiskalk interface. This enterprise application prioritizes information density, workflow efficiency, and visual consistency across complex data entry and management screens.

## Core Design Principles
1. **Data Clarity**: Dense information presented with clear visual hierarchy
2. **Workflow Efficiency**: Quick access to frequently used functions, minimal clicks
3. **Visual Consistency**: Unified component library across all modules
4. **Professional Polish**: Modern, trustworthy aesthetic suitable for business operations

---

## Typography
- **Primary Font**: System UI stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial`)
- **Monospace**: Use for numbers, IDs, AWB codes (`ui-monospace, 'SF Mono', Menlo, Consolas`)

**Hierarchy:**
- Page Headers: 24-26px, font-weight 700
- Section Headers: 18-20px, font-weight 700
- Card Titles: 16-18px, font-weight 600
- Body Text: 14-15px, font-weight 400
- Labels: 13-14px, font-weight 600
- Helper Text: 12-13px, font-weight 400

---

## Layout System
**Spacing Scale**: Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 (p-2, m-4, gap-6, etc.)

**Major Layout Patterns:**
- **Dashboard**: Sidebar (260px) + main content area
- **Order Entry**: 3-section layout (header, dual-column form, bottom split: table 40% + tabs 60%)
- **Module Views**: Full-width with internal card-based sections
- **Responsive**: Stack columns on mobile (<768px), maintain density on desktop

---

## Color Palette

### Dark Mode (Default)
- Background: `#0f1220` with radial gradient overlay
- Panel/Cards: `#151a2d` to `#121731` gradients
- Text: `#e8ebff` (primary), `#a0a7c2` (muted)
- Accent Primary: `#5b8cff` to `#4a7bff` gradient
- Accent Success: `#29d39a` to `#4ee5b6` gradient
- Accent Danger: `#ff5b7f` to `#ff8aa2` gradient
- Borders: `#232942`
- Input Background: `#0e1330`

### Light Mode
- Background: `#eef2f7` to `#f6f8fb` gradient
- Panel/Cards: `#ffffff`
- Text: `#0b1220` (primary), `#475569` (muted)
- Accent Primary: `#3b82f6`
- Accent Success: `#16a34a`
- Accent Danger: `#ef476f`
- Borders: `#e2e8f0`
- Input Background: `#f8fafc`

---

## Component Library

### Buttons
- **Primary**: Gradient background (accent color), 10px border-radius, 8-14px padding, font-weight 600, subtle hover lift (translateY(-1px))
- **Secondary**: Transparent with border, same styling
- **Danger**: Red gradient for destructive actions
- **Icon Buttons**: 36-38px square, minimal padding, centered icon

### Inputs & Forms
- **Text Inputs**: 36-38px height, 10px border-radius, 1px border, 6-10px padding
- **Focus State**: Accent color border + 3px rgba shadow (accent @ 15% opacity)
- **Selects/Dropdowns**: Match input styling, custom arrow icon
- **Checkboxes**: 18px size, accent color when checked
- **Labels**: 600 weight, 13-14px, positioned above inputs with 8px gap

### Cards
- **Background**: Panel color with 1px border
- **Border Radius**: 16px for major cards, 12px for nested elements
- **Padding**: 14-20px depending on card size
- **Shadow**: `0 10px 30px rgba(0,0,0,.25)` (dark), `0 10px 30px rgba(0,0,0,.12)` (light)

### Tables
- **Row Height**: 44-48px for data rows
- **Header**: Sticky positioning, muted color background, 600 weight
- **Borders**: Bottom border only (1px, border color)
- **Hover**: Subtle background change on row hover
- **Spacing**: 8px gap between rows (border-spacing)
- **Active Row**: Highlighted with accent background tint

### Badges & Pills
- **Metric Pills**: Rounded-full (999px), chip background, 1px border, 4-10px padding, inline-flex
- **Status Badges**: Color-coded (green=delivered, yellow=in-transit, red=pending, blue=picked-up)
- **Format**: Small text (12px), 600 weight, minimal padding

### Tabs (Karteikarten System)
- **Tab Bar**: Horizontal flex, 1px bottom border
- **Inactive Tabs**: Muted text, 600 weight, 12-16px padding, hover state
- **Active Tab**: Accent color text + bottom border (3px accent), no background
- **Content Area**: Card with 16-20px padding below tabs

### Navigation Sidebar
- **Width**: 260px fixed
- **Background**: Gradient (darker accent shades)
- **Items**: Full-width buttons, 16px vertical padding, flex with icon+label, 600 weight
- **Active State**: Lighter background overlay (20% white), bold text
- **Icons**: 18-20px, consistent spacing (12-14px gap from text)

---

## Module-Specific Patterns

### Order Entry Screen
- **Header Bar**: Sticky, white/panel background, contains POD#, AWB, Status, Save button
- **Form Grid**: Two-column (Absender/Empfänger), each column 6-8 inputs stacked
- **Service Row**: Horizontal form fields (Service, Fahrzeug, Km, Stück, Dates) with compact spacing
- **Bottom Split**: Order list table (40%, scrollable) + Tab content (60%)
- **Spacing**: Tight vertical rhythm (8-12px between fields) to maximize screen usage

### Dashboard/Overview
- **Widget Cards**: Grid layout (3-4 columns on desktop), each showing KPIs with large numbers + labels
- **Quick Actions**: Prominent button row for "Neuer Auftrag", "Routen-Optimierung", "Live-Karte"
- **Recent Orders**: Full-width table below widgets

### Live Map Module
- **Map Container**: Full height minus header (calc(100vh - 80px))
- **Sidebar Overlay**: 320px, semi-transparent card overlay on map, driver list with status dots
- **Controls**: Absolute positioned controls (date picker, filters) in top-right corner with card backgrounds

### User Management
- **User List**: Left side (40%), cards with user info
- **Permission Panel**: Right side (60%), grouped checkboxes in sections (Aufträge, Routen, Karte, etc.)
- **Checkbox Groups**: Labeled sections with dividers, compact checkbox rows (32px height)

---

## Animations & Interactions
**Minimal, purposeful animations only:**
- Button hover: translateY(-1px) + shadow increase (0.2s ease)
- Tab switching: Instant content swap (no transition)
- Theme toggle: Smooth color transitions (0.3s ease-in-out)
- Avoid: Page transitions, excessive loading spinners, decorative animations

---

## Accessibility
- Maintain 4.5:1 contrast ratio for all text
- Focus indicators: 3px accent color ring
- Keyboard navigation: All interactive elements focusable
- Form validation: Inline error messages below inputs (danger color)
- Screen reader: Semantic HTML, ARIA labels where needed

---

## Dark/Light Mode Toggle
- **Button**: Icon-only in header (moon/sun icon swap)
- **Persistence**: localStorage key `theme` with values `dark`/`light`
- **Implementation**: CSS variables (all colors defined in `:root` and `[data-theme="light"]`)
- **Transitions**: All color properties transition with 0.3s ease-in-out

---

## Images
**No decorative imagery needed**. This is a data-driven enterprise application. Use icons throughout:
- **Icon Library**: Heroicons or Material Icons (via CDN)
- **Usage**: Navigation items, status indicators, action buttons, table column headers
- **Size**: 18-20px standard, 24px for prominent actions