# NDT Smart Testing Node Dashboard - Design Guidelines

## Design Approach

**Selected Approach:** Industrial Monitoring Interface with Material Design foundations
**Rationale:** Technical demonstration dashboard for NDT quality control systems requiring clear data visualization, real-time status monitoring, and professional industrial aesthetics suitable for B2B client presentations.

**Core Principles:**
- Clarity over decoration - information must be instantly readable
- Status-first design - system state always visible
- Professional industrial aesthetic - conveys reliability and precision
- Real-time feedback - immediate visual response to scenario execution

## Color Palette

**Dark Mode Foundation (Primary Interface)**
- Background Primary: 220 20% 12% (Deep slate blue-gray)
- Background Secondary: 220 18% 16% (Elevated surfaces)
- Background Tertiary: 220 16% 20% (Cards, panels)

**Brand & Accent Colors**
- Primary Brand: 210 100% 50% (Technical blue - trust, precision)
- Success: 142 71% 45% (Safety green - passed validations)
- Warning: 38 92% 50% (Amber - attention required)
- Error: 0 84% 60% (Safety red - failures, blocked)
- Critical: 15 100% 55% (Safety orange - alerts)

**Text & Neutrals**
- Text Primary: 220 15% 95% (High contrast white)
- Text Secondary: 220 10% 70% (Muted information)
- Text Tertiary: 220 8% 50% (Subtle labels)
- Border: 220 15% 25% (Subtle dividers)

## Typography

**Font Stack:**
- Primary: 'Inter', system-ui, -apple-system (Technical clarity, excellent readability)
- Monospace: 'JetBrains Mono', 'Fira Code', monospace (Logs, IDs, technical data)

**Scale & Weights:**
- Display/Headers: text-2xl to text-4xl, font-semibold (600)
- Section Titles: text-xl, font-medium (500)
- Body Text: text-sm to text-base, font-normal (400)
- Technical Data: text-xs to text-sm, font-mono, font-medium (500)
- Labels: text-xs, font-medium (500), uppercase tracking

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component padding: p-4 to p-6
- Section gaps: gap-6 to gap-8
- Page margins: px-8, py-6
- Tight groupings: gap-2 to gap-4

**Grid Structure:**
- Primary Layout: Two-column split (60/40 or 70/30)
  - Left: Controls, scenario selector, workflow visualization
  - Right: Real-time output, logs, status panels
- Dashboard Panels: CSS Grid with gap-6
- Responsive: Stack to single column on mobile (max-w-full)

## Component Library

### Navigation & Controls
**Header Bar:**
- Fixed top position with backdrop blur
- Contains: Logo, system title, status indicator dot
- Height: h-16, border-b with primary color accent
- Background: Slightly transparent with blur effect

**Scenario Selector:**
- Card-based layout with grid of 6 scenario cards
- Each card shows: Icon, scenario name, type badge, description
- Interactive states: Hover lift effect, active border glow
- Color-coded badges: Success (green), Error scenarios (red/orange)

### Workflow Visualization
**Node Progress Stepper:**
- Horizontal timeline showing 8 modules
- States: Pending (gray), Active (pulsing blue), Success (green), Failed (red)
- Connector lines between nodes showing flow direction
- Icons for each module: 🚪 Gatekeeper, 📷 Vision, 🛡️ Safety, etc.

**Status Indicators:**
- Circular dots for quick status: 12px diameter
- Colors match validation states
- Pulse animation for active states

### Data Display
**Real-time Log Output:**
- Terminal-style monospace display
- Height: Fixed viewport allocation (min-h-96)
- Auto-scroll to latest entry
- Color-coded prefix icons (emoji from script)
- Background: Slightly darker than panel background
- Text color variations by message type

**Information Panels:**
- Contract Details Card: Displays ID, part ID, operator, station
- Module Status Grid: 2x4 grid showing each module's current state
- Metrics Strip: Ledger entries, broadcasts, alerts counters

**Alert/Broadcast Display:**
- Sliding notification cards from top-right
- Severity-based coloring and icons
- Auto-dismiss or persistent based on severity
- Sound optional for critical alerts

### Interactive Elements
**Buttons:**
- Primary Action: Solid blue background, white text, px-6 py-3, rounded-lg
- Secondary: Outline style with border-2, transparent background
- Danger: Solid red background for stop/reset actions
- Sizes: Default (text-sm), Large (text-base px-8 py-4)
- Hover: Slight brightness increase, no background blur needed

**Cards:**
- Background: Tertiary background color
- Border: 1px solid with 20% opacity border color
- Rounded: rounded-xl (12px)
- Padding: p-6
- Hover: Subtle border color brightening, slight shadow increase

**Badges:**
- Small pills showing status/type
- Rounded-full, px-3 py-1, text-xs font-medium
- Background: 15% opacity of status color
- Border: 1px solid status color at 40% opacity

## Animations

**Critical Principle:** Minimal, purposeful animations only

**Permitted Animations:**
- Active module pulse: Gentle 2s opacity fade on current node
- Log entry fade-in: 200ms opacity transition on new messages
- Card hover lift: 150ms transform translateY(-2px)
- Status indicator pulse: 1.5s scale animation for active states
- Loading spinner: Only during scenario execution
- Alert slide-in: 300ms from top-right

**Prohibited:**
- Continuous background animations
- Decorative particle effects
- Unnecessary transitions on data updates

## Technical Specifications

**Execution Flow Visualization:**
- Left-to-right progression through 8 modules
- Current module highlighted with primary color glow
- Completed modules show checkmark in success color
- Failed modules show X icon in error color
- Lines connecting modules dim when inactive

**Data Presentation:**
- Use monospace for all technical identifiers (contract IDs, part numbers, user IDs)
- Maintain emoji prefixes from script output (🔒, 📷, 🛡️, ✅, ❌)
- Timestamp format: HH:MM:SS.mmm for log entries
- Preserve indentation for nested log messages

**Responsive Behavior:**
- Desktop (1280px+): Two-column layout
- Tablet (768-1279px): Stacked with workflow on top
- Mobile (<768px): Single column, collapsible panels

## Professional Touches

**Industrial Identity:**
- Subtle blueprint-style grid pattern on main background (5% opacity)
- Header includes "SMART Testing Node v2.0" with build number
- Footer shows "System Status: Online" with uptime indicator

**Data Integrity Indicators:**
- Show ledger hash signatures (truncated)
- Display broadcast count in real-time
- Show module execution timestamps

**Client Presentation Mode:**
- Clean, uncluttered interface emphasizing workflow clarity
- Professional color scheme avoiding gaming/consumer aesthetics
- Clear visual hierarchy prioritizing test results and validation states
- Subtle branding opportunities (NDT company logo placeholder in header)