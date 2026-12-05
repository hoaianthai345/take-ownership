# Functional Design Plan: Take Ownership Web Shop

## Unit Context
**Unit Name**: take-ownership-web-shop
**Unit Type**: Complete web application (single unit)
**Responsibilities**: 
- Customer store interface (browse, search, filter, cart, checkout)
- Admin interface (product and order management)
- Business rules (shipping, stock, order status)
- SEO foundations

## Functional Design Checklist

### Part 1: Database Schema & Domain Model
- [ ] Design Products table with all fields and constraints
- [ ] Design Orders table with order code generation strategy
- [ ] Design Order Items table with non-cascading foreign key
- [ ] Define indexes for performance
- [ ] Document entity relationships and constraints

### Part 2: Business Rules Module
- [ ] Shipping calculation rules (free at 500k+, 30k otherwise)
- [ ] Stock validation rules (sold-out, over-stock prevention)
- [ ] Order status transition rules (valid states, final states)
- [ ] Restock on cancellation logic (handle deleted products)
- [ ] Product deletion with snapshot preservation

### Part 3: Order Code Generation
- [ ] Algorithm for TO-XXXXXX format (6 chars, excluding 0, O, 1, I)
- [ ] Uniqueness guarantee strategy
- [ ] Collision handling

### Part 4: Backend API Design
- [ ] Product endpoints (list, get, create, update, delete)
- [ ] Order endpoints (list, get, create, update status)
- [ ] Cart quote endpoint (calculate subtotal, shipping, total)
- [ ] Order lookup endpoint (by phone)
- [ ] Admin analytics endpoint (revenue, order count, low stock)
- [ ] SEO endpoints (robots.txt, sitemap.xml)
- [ ] Static file serving (images)

### Part 5: Frontend Component Architecture
- [ ] Store pages structure (Home, Product, Cart, Checkout, Confirmation, Order Lookup, Category, 404)
- [ ] Admin pages structure (Overview, Products, Orders)
- [ ] Shared components (Header with cart count, GradeBadge, BatteryDisplay, MoneyFormat)
- [ ] State management (zustand for cart with persistence)
- [ ] API integration (@tanstack/react-query)
- [ ] Form validation (react-hook-form with zod)

### Part 6: Vietnamese Interface Specifications
- [ ] All UI labels and messages in Vietnamese
- [ ] Grade descriptions and tooltips
- [ ] Battery health labels (Tốt/Khá/Đã chai)
- [ ] Error messages
- [ ] Form validation messages

### Part 7: SEO Structure
- [ ] URL patterns (/san-pham/<id>-<slug>, /danh-muc/<slug>)
- [ ] Slug generation and redirect logic
- [ ] Metadata structure (title, description, OG tags)
- [ ] JSON-LD structured data formats
- [ ] Canonical URL logic

## Questions

Based on the comprehensive requirements already provided, I have analyzed all aspects of the functional design. The requirements document is exceptionally detailed with:
- Complete data model specifications (3.3.1, 3.3.2, 3.3.3)
- Detailed business rules (3.4.1 through 3.4.6)
- Order code format specified (TO-XXXXXX, non-guessable)
- Complete UI specifications for all pages
- Vietnamese interface requirements with specific translations
- SEO structure fully defined (5a through 5h)
- Clear implementation order with 12 steps

**All functional design aspects are unambiguous in the requirements. No clarifying questions needed.**

If you identify any area where additional clarification would improve the functional design, please let me know and I will add questions.

[Response]: No questions needed - requirements are comprehensive

---

## Plan Execution Status

This plan will generate the following artifacts:
1. `business-logic-model.md` - Complete business logic flows
2. `business-rules.md` - Detailed business rules with test scenarios
3. `domain-entities.md` - Database schema and entity definitions
4. `frontend-components.md` - Component hierarchy and structure

**Ready to proceed once plan is approved.**
