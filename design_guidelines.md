# Design Guidelines: Cake Ordering Platform

## Design Approach
**Reference-Based: E-commerce + Food Platform Hybrid**
- Customer Site: Inspired by Shopify storefronts + food delivery platforms (UberEats, DoorDash) - emphasizing visual appeal and product presentation
- Admin Panel: Clean, functional dashboard inspired by Shopify Admin - prioritizing efficiency and data clarity

## Typography System

**Customer Site:**
- Headings: Google Fonts 'Playfair Display' (elegant serif for luxury cake feel)
  - H1: text-5xl md:text-6xl font-bold
  - H2: text-3xl md:text-4xl font-semibold
  - H3: text-2xl md:text-3xl font-medium
- Body: Google Fonts 'Inter' (clean, readable sans-serif)
  - Base: text-base leading-relaxed
  - Small: text-sm
  - Buttons/CTAs: text-base font-semibold

**Admin Panel:**
- All text: Google Fonts 'Inter'
  - Headers: text-2xl font-bold
  - Section titles: text-lg font-semibold
  - Body/forms: text-sm

## Layout & Spacing

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-4 to p-8
- Section spacing: py-12 md:py-20
- Card gaps: gap-6 to gap-8
- Form fields: space-y-4

**Customer Site Grid System:**
- Container: max-w-7xl mx-auto px-4
- Product grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Custom cake form: Single column max-w-2xl for focused experience

**Admin Panel Layout:**
- Sidebar navigation: Fixed left sidebar w-64
- Main content: Flexible width with max-w-6xl
- Data tables: Full width with horizontal scroll on mobile

## Component Library

### Customer Site Components

**Hero Section:**
- Full-width hero with large background image (happy customers with celebration cake)
- Height: min-h-[500px] md:min-h-[600px]
- Centered content overlay with blurred background buttons
- Primary CTA: Large button with backdrop-blur-md
- Trust indicators below hero: "500+ Happy Customers" with small icons

**Product Cards:**
- Image container: aspect-[4/3] with rounded-lg overflow-hidden
- Hover effect: Subtle scale transform (scale-105)
- Card structure: Image → Name (text-lg font-semibold) → Price (text-xl) → Quick view button
- Shadow: shadow-md hover:shadow-xl transition

**Categories Section:**
- Horizontal scrollable on mobile, grid on desktop
- Large clickable category cards with representative images
- Category name overlay with backdrop-blur

**Custom Cake Request Form:**
- Single-column layout with clear visual hierarchy
- Image upload zone: Large dashed border dropzone (min-h-48) with drag-and-drop
- Text area: min-h-32 for customer descriptions
- Special instructions: Collapsible section with icon
- Progress indicator: Steps (1. Upload → 2. Describe → 3. Checkout)

**Checkout Flow:**
- Two-column layout (lg: order summary right, form left)
- Payment method cards: Radio selection with method icons (JazzCash, EasyPaisa logos)
- Order summary: Sticky on desktop

**Order Tracking:**
- Timeline visualization: Vertical stepper with connecting lines
- Status cards: Large icons with status descriptions
- Delivery info card: Prominent with countdown timer

### Admin Panel Components

**Dashboard Layout:**
- Top bar: Fixed with admin name, notifications, logout
- Sidebar: Fixed navigation with icon + label, grouped by function
- Main content: Cards for quick stats (Total Orders, Revenue, Pending)

**Data Tables:**
- Striped rows for readability
- Action buttons: Icon buttons (edit, delete, view) aligned right
- Filters: Sticky top bar above table
- Pagination: Bottom with page numbers + per-page selector

**Admin Forms:**
- Two-column layout for wide forms (Category name | Icon upload)
- Clear field labels above inputs
- Validation messages inline below fields
- Action buttons: Primary right-aligned, Cancel secondary

**Order Management Panel:**
- Order card view: Shows customer image upload prominently
- Order details: Expandable accordion with customer instructions
- Status selector: Dropdown with visual status indicators
- Image viewer: Modal for full-size custom cake images

**CRUD Interfaces:**
- List view: Table with search + filter bar
- Add/Edit: Modal or slide-in panel (not new page)
- Delete: Confirmation modal with warning
- Bulk actions: Checkbox selection with action bar

## Images

**Customer Site Images:**
1. **Hero Section:** Large, high-quality image of celebration scene with beautifully decorated cake, happy family/friends (conveys joy and quality) - Full-width background
2. **Product Cards:** Professional cake photography with consistent styling - each card shows one cake variety
3. **Category Images:** Representative cake images for each category (Wedding Cakes, Birthday Cakes, Custom Designs)
4. **Custom Cake Examples:** Gallery of 4-6 previous custom cake designs to inspire customers
5. **Trust Section:** Small circular customer photos for testimonials (if included)

**Admin Panel Images:**
- Minimal decorative images
- Focus on uploaded cake images and customer photos in order management
- Product images in CRUD interfaces

## Key Interactions

**Customer Site:**
- Smooth page transitions
- Image zoom on hover for product cards
- Form validation: Real-time with inline messages
- Loading states: Skeleton screens for product grids
- Success confirmations: Toast notifications for order placement

**Admin Panel:**
- Instant feedback on all actions
- Confirmation dialogs for destructive actions
- Auto-save indicators for forms
- Real-time order notifications badge

## Responsive Behavior

- Mobile-first approach
- Hamburger menu for customer site navigation (< lg breakpoint)
- Admin sidebar collapses to icons only on tablet
- Product grids: 1 column mobile → 2 tablet → 3 desktop
- Forms stack to single column on mobile
- Tables scroll horizontally on mobile with sticky first column

## Accessibility
- High contrast between text and backgrounds
- Focus indicators on all interactive elements
- Skip navigation links for admin panel
- Proper heading hierarchy throughout
- Alt text for all product images
- Form labels always visible (no placeholder-only inputs)