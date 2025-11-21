# Design Guidelines: Local Jewelry Shop Ecommerce

## Design Approach

**Reference-Based Approach**: Drawing inspiration from luxury ecommerce leaders (Tiffany & Co., Mejuri, Net-a-Porter) to create an elegant, trust-building experience that showcases jewelry as premium products requiring careful consideration.

**Core Principles**:
- Premium aesthetic with generous whitespace
- Photography-first content strategy
- Trust and credibility through professional polish
- Mobile-optimized for on-the-go browsing

## Color Palette

**Primary Color**: Purple (270° hue)
- Light mode: `hsl(270 70% 50%)` - Rich purple for buttons, links, and accents
- Dark mode: `hsl(270 70% 60%)` - Brighter purple for dark backgrounds
- Conveys luxury, creativity, and sophistication
- Used for primary CTAs, active states, and brand elements

## Typography

**Font Stack** (Google Fonts):
- Primary: Cormorant Garamond (serif) - elegant, luxury feel for headings
- Secondary: Montserrat (sans-serif) - clean, modern for body text

**Hierarchy**:
- H1: Cormorant Garamond, 3xl to 5xl, medium weight
- H2: Cormorant Garamond, 2xl to 4xl, medium weight
- H3: Montserrat, xl to 2xl, semibold
- Body: Montserrat, base, regular (400)
- Captions/Meta: Montserrat, sm, light (300)

## Layout System

**Spacing Primitives**: Tailwind units of 4, 6, 8, 12, 16, 24
- Tight spacing: p-4, gap-4
- Standard spacing: p-8, gap-8, py-12
- Generous spacing: py-16, py-24 (section breaks)

**Grid Strategy**:
- Product grids: 2 columns mobile, 3-4 columns desktop
- Max container width: max-w-7xl with px-6 breathing room
- Category pages: Full-width grids with consistent gaps (gap-6 to gap-8)

## Core Components

### Navigation
- Sticky header with transparent-to-solid scroll transition
- Logo centered or left-aligned
- Primary nav: Collections, Shop, About, Contact
- Right-aligned: Search icon, Cart (with count badge), Account icon
- Mobile: Hamburger menu with slide-in drawer
- Use Heroicons for all navigation icons

### Hero Section
- **Full-width hero with large lifestyle image** (80vh height)
- Overlay with centered headline and CTA
- Headline: Large Cormorant Garamond with generous letter spacing
- CTA button with blurred background (backdrop-blur-sm with semi-transparent bg)
- Single primary CTA: "Shop Collection" or "Explore Jewelry"

### Product Cards
- High aspect ratio images (3:4 or 1:1) with hover zoom effect
- Product name below image (Montserrat, semibold)
- Price prominently displayed
- Secondary info: Metal type, stone type (small, light text)
- Quick view button on hover (bottom of image)
- Wishlist heart icon (top-right corner)

### Product Detail Page
- Two-column layout (image gallery left, details right)
- Image gallery: Large primary image with thumbnail strip below
- Sticky product details sidebar on scroll (desktop)
- Details include: Price, description, specifications table, size/customization options
- Prominent "Add to Cart" button (large, full-width on mobile)
- Trust indicators: Free shipping, returns policy, secure payment icons

### Shopping Cart
- Slide-out drawer from right side
- Cart items with thumbnail, name, price, quantity controls
- Subtotal with clear typography hierarchy
- Sticky footer with "Checkout" CTA
- Empty state: Icon + message + "Continue Shopping" link

### Checkout Flow
- Clean, distraction-free layout (hide main nav)
- Progress indicator at top (Steps: Cart → Info → Payment → Confirm)
- Single-column form with clear field grouping
- Stripe payment element integration
- Order summary sticky sidebar (desktop)

### Category Pages
- Breadcrumb navigation
- Filter sidebar (collapsible on mobile): Categories, Price range, Metal type, Stone type
- Sort dropdown (top-right): Featured, Price (low-high), New arrivals
- Product grid with pagination or infinite scroll

## Images

**Required Images**:
1. **Hero Image**: Full-width lifestyle shot of jewelry being worn (elegant hand with rings, necklace on model, etc.) - aspirational and premium feeling
2. **Product Images**: Multiple high-quality photos per product - front view, detail shots, worn on model, packaging
3. **Category Banners**: Header images for each collection (Rings, Necklaces, Bracelets, Earrings)
4. **About/Story Section**: Workshop or artisan photos to build authenticity
5. **Trust Section**: Icons for shipping, returns, authentication (use Heroicons)

**Image Treatment**:
- Consistent white or neutral backgrounds for product shots
- Lifestyle images with subtle overlays for text readability
- Lazy loading for performance
- Responsive srcset for different viewport sizes

## Component Library

**Buttons**:
- Primary: Large, rounded, Montserrat semibold
- Secondary: Outlined variant
- Icon buttons: Minimal, icon-only with hover states
- Backdrop blur for buttons over images

**Form Inputs**:
- Clean, minimal borders
- Floating labels or placeholder text
- Generous padding (p-4)
- Focus states with subtle border enhancement

**Cards**:
- Minimal shadows (shadow-sm for elevation)
- Rounded corners (rounded-lg)
- Hover states: Subtle lift (shadow-md transition)

**Badges**:
- Small, rounded-full for "New", "Sale", material types
- Positioned absolutely on product cards

## Animations

**Minimal, purposeful animations only**:
- Image zoom on hover (product cards)
- Smooth cart drawer slide-in
- Fade-in for page transitions
- Scroll-triggered fade-ins for section reveals (very subtle)

## Mobile Considerations

- Touch-friendly tap targets (min 44px)
- Collapsible filters into bottom drawer
- Sticky add-to-cart on product pages
- Simplified navigation with hamburger menu
- Stack all multi-column layouts to single column

This design creates a premium, trustworthy shopping experience that lets the jewelry shine while providing a smooth path from browsing to purchase.