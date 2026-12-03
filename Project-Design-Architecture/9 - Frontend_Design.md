# Frontend Design layout (basic wireframes )

## Application user flow

<img src="../UI_Layout/1 - app_flow.png" alt="Project Screenshot" width="500">

`` For MVP keep ui only for the available features, no need to work on the other features shown on the ui below, just the MVP features for now.``

## Pages wireframe


### 1. Login/Register page

#### Mobilei

<img src="../UI_Layout/login_register_mobile.png" alt="Project Screenshot" width="500">

#### Desktop

<img src="../UI_Layout/login_register_desktop.png" alt="Project Screenshot" width="500">



### 3. Dashboard page

Shows:
- Total spend this month ( at the top)
- Budget left(monthly)
- Top food category 
- spending by catogery ( show in a bar with diff colors for every category)
- a list of recent expenses (GET / getAllExpenses limit=5)

#### 3.1 Dashboard - mobile view
<img src="../UI_Layout/3 - home-page-mobile.png" alt="Project Screenshot" width="500">

#### 3.2 Dashboard - web view
<img src="../UI_Layout/3 - home-page-web.png" alt="Project Screenshot" width="500">

#### Architecture

- After user adds a new expense, it's shown in the recent expenses section, rather than in a modal/card. The user can then have the option to edit it right there if needed. For this reason there in no need to send expense if in res when an expense is added.

### 4. Add expense (drawer)
<img src="../UI_Layout/4 - add-expense.png" alt="Project Screenshot" width="500">

A few design choices worth calling out:

- Amount is huge and front-and-center — it's the one field every single expense needs, so it gets the most visual weight, like a calculator display. Tapping it should bring up a numeric keypad on mobile.
- Category is a horizontal scrollable icon row, not a dropdown — one tap instead of open-menu-then-select. Faster for the most repeated action in the app. The selected one gets a colored ring so it's obvious at a glance.
- Date defaults to "Today" — most expenses are logged same-day, so don't make users pick a date every time. Tapping it opens a date picker only when needed.
- Note is optional and de-emphasized — placed last, small placeholder text, no pressure to fill it in.

- One practical tip: use the same Dialog/Drawer component conditionally — shadcn doesn't auto-switch between them, so you'd use a media query hook (useMediaQuery or Tailwind's md: breakpoint logic) to render Drawer under ~768px and Dialog above it, while sharing the same form component inside both.


### 5. Expenses list page

*full page*
*opens on clicking show all on recent expenses section on the home page*

#### 5.1 Expenses list - mobile view
<img src="../UI_Layout/5 - expenses-list-mobile.png" alt="Project Screenshot" width="500">

#### 5.2 Expenses list - web view
<img src="../UI_Layout/5 - expenses-list-web.png" alt="Project Screenshot" width="500">

### 6. Expense details page (not decided yet)
#### 6.1 Expense details - mobile view
#### 6.2 Expense details - web view

### 7. Edit expense page (not decided yet)
#### 7.1 Edit expense - mobile view
#### 7.2 Edit expense - web view

### 8. Budget Page 
*not decided yet*
*opens on clicking monthly budget section*


# Frontend Design System – Naming & Classification Reference

## 1. Colors

| Category | Purpose |
|---|---|
| Primary | Main brand and action color |
| Secondary | Supporting brand color |
| Accent | Highlights and visual emphasis |
| Background | Main page background |
| Surface | Cards, modals, panels |
| Text Primary | Main readable text |
| Text Secondary | Supporting text |
| Muted | Less prominent text and elements |
| Border | Borders and dividers |
| Success | Successful actions and states |
| Warning | Warnings and caution |
| Error / Danger | Errors and destructive actions |
| Info | Informational messages |

**Color States:**
- Default
- Hover
- Active / Pressed
- Focus
- Disabled
- Selected

## 2. Typography

| Category | Purpose |
|---|---|
| Display | Large promotional or hero text |
| Heading | Page and section headings |
| Body | Normal paragraph text |
| Label | Form labels and field names |
| Caption | Small supporting text |
| Muted Text | Less prominent information |
| Placeholder | Input placeholder text |
| Link | Clickable text |
| Code | Code snippets and technical text |

**Typography Properties:**
- Font Family
- Font Size
- Font Weight
- Line Height
- Letter Spacing
- Text Alignment
- Text Decoration

## 3. Spacing

| Category | Purpose |
|---|---|
| Padding | Space inside an element |
| Margin | Space outside an element |
| Gap | Space between flex/grid children |
| Section Spacing | Space between page sections |
| Container Spacing | Space around page content |

**Spacing Scale:** `xs → sm → md → lg → xl → 2xl`

## 4. Borders & Radius

| Category | Purpose |
|---|---|
| Border Width | Border thickness |
| Border Color | Border appearance |
| Border Style | Solid, dashed, dotted |
| Border Radius | Rounded corners |
| Divider | Separating sections |
| Outline | Focus and selection outline |

**Radius Scale:** `none → sm → md → lg → xl → full`

## 5. Shadows & Elevation

| Category | Purpose |
|---|---|
| Shadow XS | Very subtle depth |
| Shadow SM | Small elevation |
| Shadow MD | Medium elevation |
| Shadow LG | Large elevation |
| Shadow XL | Strong elevation |
| Inner Shadow | Depth inside an element |

## 6. Layout

| Category | Purpose |
|---|---|
| Container | Main content wrapper |
| Max Width | Maximum content width |
| Grid | Grid-based layouts |
| Flexbox | Flexible layouts |
| Header | Top navigation area |
| Navbar | Main navigation |
| Sidebar | Side navigation |
| Main Content | Primary page content |
| Section | Content grouping |
| Footer | Bottom section |
| Breakpoints | Responsive screen sizes |

## 7. Components

### Buttons
- Primary
- Secondary
- Outline
- Ghost
- Destructive
- Icon Button

### Form Elements
- Input
- Textarea
- Select
- Checkbox
- Radio
- Switch
- Slider
- Date Picker

### Data Display
- Card
- Table
- List
- Badge
- Avatar
- Tooltip
- Progress Bar

### Navigation
- Navbar
- Sidebar
- Breadcrumbs
- Tabs
- Pagination
- Menu

### Feedback & Overlays
- Modal
- Dialog
- Toast
- Alert
- Snackbar
- Drawer
- Popover
- Dropdown

## 8. Icons & Images

| Category | Purpose |
|---|---|
| Icon Size | Small, medium, large |
| Icon Color | Primary, secondary, muted |
| Icon Style | Filled, outlined, duotone |
| Image | Content images |
| Avatar | User profile images |
| Logo | Brand identity |
| Illustration | Decorative or explanatory visuals |
| Placeholder | Fallback image or content |

## 9. Interactive States

| State | Meaning |
|---|---|
| Default | Normal appearance |
| Hover | Mouse hovering over element |
| Focus | Element receiving keyboard focus |
| Active | Element currently being pressed |
| Selected | Element currently selected |
| Disabled | Element unavailable |
| Loading | Action in progress |
| Error | Something went wrong |
| Success | Action completed successfully |

## 10. Animation & Transitions

| Category | Purpose |
|---|---|
| Duration | Animation speed |
| Easing | Animation movement curve |
| Transition | Smooth property changes |
| Hover Animation | Hover interactions |
| Entrance Animation | Elements appearing |
| Exit Animation | Elements disappearing |
| Loading Animation | Spinners and skeletons |

---

## Design System Hierarchy

**Design Tokens:** Colors, typography, spacing, borders, radius, shadows, etc.

**Components:** Buttons, cards, inputs, navbar, sidebar, modals, tables, etc.

Components use design tokens to maintain a consistent appearance throughout the application.