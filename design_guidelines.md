# Mobile POS Design Guidelines for Indian Retailers

## Authentication & User Management

**Auth Required**: Multi-user with role-based access (Owner, Manager, Cashier, Accountant)

**Implementation:**
- SSO: Apple Sign-In (iOS required), Google Sign-In (Android)
- Login screen: Large SSO buttons, language selector at bottom
- Profile: Customizable avatar (3 preset diverse Indian shopkeeper options), display name, shop name, GSTIN field, language preference
- Account management: Logout (with confirmation), Delete account (Settings > Account > Delete with double confirmation)

## Navigation & Screen Specifications

**Tab Bar** (Bottom, 65px height, Feather icons):
1. **Home**: Dashboard (today's sales, low stock alerts, quick actions)
2. **Inventory**: Product catalog and stock management
3. **Billing** (Center): Primary sales/checkout interface
4. **Reports**: Analytics and GST reports
5. **More**: Customers, settings, multi-store, help

**Universal Safe Areas:**
- Top: headerHeight + 24px
- Bottom: tabBarHeight + 24px
- FAB position: 16px from edges + safe area

### Key Screen Layouts

**Home/Dashboard:**
- Transparent header: shop name, notification bell, multi-store selector
- Cards: Today's Sales Summary (revenue, transactions, GST), Low Stock Alerts, Quick Actions

**Inventory:**
- Search bar + filter + add button in header
- Horizontal category chips
- Product list/grid: image, name, SKU, color-coded stock (green=in stock, yellow=low, red=out)
- FAB: Add Product

**Product Detail/Edit:**
- Form fields: image picker, name, SKU/barcode, category dropdown, variants (expandable), stock per location, price, tax rate, HSN code, reorder threshold
- Save/Submit at bottom (not header)

**Billing/Checkout:**
- Header: Barcode scan (right), search (left)
- Scrollable cart items: name, qty spinner, price, remove icon
- Subtotal, tax breakdown, prominent total
- Bottom action bar (above tabs): Payment selector, Complete Sale button

**Reports:**
- Header: Date range selector, export button
- Period tabs (Today, Week, Month, Custom)
- Charts: Bar (sales trend), Pie (category breakdown)
- Summary cards + detailed table

**Customers:**
- Search bar + add button
- List: name, phone, last purchase
- FAB: Add Customer

**Settings/More:**
- Grouped sections: Account, Shop Details, Language (English/Hindi), Multi-Store, User Management (Owner only), Sync Status, Help, About

## Design System

### Color Palette
**Primary:** `#2563EB` | Dark: `#1E40AF` | Light: `#DBEAFE`  
**Status:** Success `#059669` | Warning `#F59E0B` | Error `#DC2626` | Info `#0891B2`  
**Neutral:** Background `#F9FAFB` | Surface `#FFFFFF` | Border `#E5E7EB` | Text Primary `#111827` | Secondary `#6B7280` | Disabled `#9CA3AF`  
**Indian Context:** GST Badge `#FEF3C7` bg + `#92400E` text | Currency `#059669` for positive amounts

### Typography (System Default)
- H1: 28px Bold (dashboard totals)
- H2: 22px Semibold (screen titles)
- H3: 18px Semibold (sections)
- Body: 16px Regular
- Caption: 14px Regular
- Small: 12px Regular
- **Special:** Price 24px Bold | SKU 14px Monospace

### Spacing Scale
xs: 4px | sm: 8px | md: 12px | lg: 16px | xl: 24px | 2xl: 32px | 3xl: 48px

### Components

**Buttons** (Height 48px, Radius 8px, Press opacity 0.7):
- Primary: bg `Primary`, text `#FFFFFF`
- Secondary: bg `#FFFFFF`, border `Primary`, text `Primary`
- Text: No bg, text `Primary`, underline on press

**Cards:**
- bg `#FFFFFF`, radius 12px, padding 16px
- Shadow: offset (0,1), opacity 0.05, radius 3
- Press: bg `#F9FAFB`

**Input Fields** (Height 48px, Radius 8px):
- Border: 1px `Border` | Focus: 2px `Primary` | Error: `Error`
- Padding: 12px

**FAB:**
- 56px diameter, bg `Primary`, icon `#FFFFFF` 24px
- Shadow: offset (0,2), opacity 0.10, radius 2

**Status Badges** (Pill, padding 4px 8px, radius 12px):
- In Stock: bg `Success` 10% opacity, text `Success`
- Low Stock: bg `Warning` 10% opacity, text `Warning`
- Out of Stock: bg `Error` 10% opacity, text `Error`

**List Items:**
- Min height 72px, divider 1px `Border`
- Press: bg `Primary Light`
- Chevron-right for navigable items

## Visual Assets

**User Avatars** (3 presets): Illustrated diverse Indian shopkeepers (traditional, modern female, young casual)

**Empty States**: Shopping bag (no products), people (no customers), cash register (no sales), alert (low stock)

**Icons**: Feather icons - home, package, shopping-cart, bar-chart-2, menu, camera, search, filter, plus, trash-2, edit-2

## Interaction Design

**Barcode Scanning:**
- Floating scan button on Billing (camera icon)
- Fullscreen camera with scan frame overlay
- Success: Haptic + sound + green flash, auto-add to cart

**Offline Mode:**
- Persistent top banner: "Offline Mode - Data will sync when connected"
- bg `#FEF3C7`, text `#92400E`
- Sync status icon in Settings (animated when syncing)

**Gestures:**
- Pull-to-refresh: Home, Inventory, Reports, Customers
- Swipe-to-delete: Cart items, customers (with confirmation)
- Long-press: Products for quick actions menu

## Accessibility & Localization

**Hindi Support:**
- Language toggle in Settings
- Devanagari script support
- Number formatting: Western (1,234) and Indian (1,23,456) lakhs/crores
- Right-aligned labels for Hindi in forms

**Touch Targets:**
- Minimum 44×44px (iOS), prefer 48×48px for primary actions
- Extra padding around small icons

**Feedback:**
- Press states on all touchables (opacity/background change)
- Loading spinners for async operations
- Toast messages (bottom, above tabs)

**Low-Bandwidth:**
- Product images max 200KB, lazy load
- Sync deltas only
- Cache: Products/categories indefinitely, transactions 90 days

## Platform-Specific

**iOS:** Native modals for forms, iOS date/time pickers, respect safe areas (notch)  
**Android:** Material bottom sheets, Android date/time pickers, back button closes modals/navigates  
**Both:** Optimize for 320px width, test Android 9+ and iOS 13+, handle keyboard appearance (resize/scroll)