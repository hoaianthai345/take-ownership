# Execution Plan: Take Ownership Web Shop

## Detailed Analysis Summary

### Project Type
**Greenfield Project** - Building a complete web shop from scratch with no existing codebase.

### Primary Changes
- Complete e-commerce web application with store and admin interfaces
- Python FastAPI backend with SQLite database
- React TypeScript frontend with Vite
- Vietnamese interface with modern animations
- SEO foundations built from the start
- Comprehensive test coverage (pytest, Vitest, Playwright)

### Change Impact Assessment

**User-facing changes**: Yes
- Complete customer store interface (home, product pages, cart, checkout, order confirmation)
- Order lookup functionality
- Product comparison feature
- Modern animations and motion design
- Vietnamese language throughout

**Structural changes**: Yes
- Two-tier architecture: FastAPI backend + React frontend
- RESTful API design
- SQLite database with SQLAlchemy Core
- State management with zustand (cart persistence)
- React Query for data fetching

**Data model changes**: Yes
- Products table (id, name, category, grade, battery, price, stock, description, image)
- Orders table (id, order_code, customer details, totals, status)
- Order items table (with product snapshots, non-cascading foreign key)
- Seed data loading from JSON

**API changes**: Yes
- Product CRUD endpoints
- Order creation and management endpoints
- Cart operations endpoints
- SEO endpoints (robots.txt, sitemap.xml)
- Static file serving (images)

**NFR impact**: Yes
- Performance: Lighthouse targets (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1)
- Accessibility: Lighthouse target ≥90
- SEO: Lighthouse target ≥95
- Motion: Reduced motion support
- Security: Non-guessable order codes, input validation
- Usability: Vietnamese interface, clear error messages

### Risk Assessment
- **Risk Level**: Medium
- **Rationale**: Moderate complexity with multiple integrated features, but clear requirements and fixed tech stack
- **Rollback Complexity**: Easy (local development, no production deployment)
- **Testing Complexity**: Moderate (unit, integration, E2E tests required)
- **Key Success Factor**: Following the 12-step implementation order with clear commit points

---

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])
    
    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>COMPLETED</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        DP["Delivery Planning<br/><b>IN PROGRESS</b>"]
        SolDesign["Solution Design<br/><b>SKIP</b>"]
        WorkBrk["Work Breakdown<br/><b>SKIP</b>"]
    end
    
    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>EXECUTE</b>"]
        NFRQ["Non-Functional Requirements<br/><b>SKIP</b>"]
        NFRDS["NFR Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        IMPL["Implementation<br/>(Planning + Generation)<br/><b>EXECUTE</b>"]
        BV["Build and Verify<br/><b>EXECUTE</b>"]
    end
    
    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate<br/><b>PLACEHOLDER</b>"]
    end
    
    Start --> WS
    WS --> RA
    RA --> DP
    DP --> FD
    FD --> IMPL
    IMPL --> BV
    BV --> End(["Complete"])
    
    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style SolDesign fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style WorkBrk fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRQ fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRDS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style DEFINE fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style DELIVER fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATE fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000
    
    linkStyle default stroke:#333,stroke-width:2px
```

---

## Phases to Execute

### DEFINE PHASE

#### ✅ Workspace Scan - COMPLETED
**Status**: Completed
**Outcome**: Identified greenfield project with no existing code

#### ✅ Codebase Analysis - SKIPPED
**Status**: Skipped (not applicable for greenfield)
**Rationale**: No existing codebase to analyze

#### ✅ Requirements Analysis - COMPLETED
**Status**: Completed with user approval and 6 refinements
**Outcome**: Comprehensive requirements document with 47 success criteria

#### ⏭️ User Stories - SKIP
**Status**: Skip
**Rationale**: 
- User provided extremely detailed requirements including specific UI text and behavior
- Clear implementation order already specified (12 steps with commit points)
- No ambiguity in user journeys or acceptance criteria
- Requirements already include detailed user scenarios
- Project scope well-defined with specific features and extras
- Per user direction: "Skip User Stories"

#### 🔄 Delivery Planning - IN PROGRESS
**Status**: In Progress
**Outcome**: This document

#### ⏭️ Solution Design - SKIP
**Status**: Skip
**Rationale**:
- Architecture is straightforward: FastAPI backend + React frontend
- Tech stack is fixed (no design decisions needed)
- Component structure clear from requirements (backend/, frontend/, e2e/)
- API design implicit in requirements (CRUD for products/orders, cart operations)
- Data model fully specified in requirements
- No architectural ambiguity
- Per user direction: "Skip Solution Design (straightforward structure)"

#### ⏭️ Work Breakdown - SKIP
**Status**: Skip
**Rationale**:
- Project treated as single unit of work per user direction
- Implementation order already specified (12 clear steps)
- No need to decompose into multiple units
- Clear commit points already defined
- Per user direction: "as one unit of work"

---

### DELIVER PHASE

#### ✅ Functional Design - EXECUTE
**Status**: Execute (balanced detail)
**Rationale**:
- Need to design data model with specific field types and constraints
- Business rules require detailed specification:
  - Shipping rules (free at 500k+, 30k otherwise) with pytest tests
  - Stock rules (validation, sold-out handling, restock) with pytest tests
  - Order status transition rules (New→Shipping/Cancelled, final states) with pytest tests
  - Order code generation (TO-XXXXXX, non-guessable)
  - Product deletion with snapshot preservation
- Database schema needs careful design:
  - Non-cascading foreign key for order_items.product_id
  - Proper indexes for performance
  - Timestamp tracking
- API contract definition for all endpoints
- Vietnamese grade descriptions and battery labels

**Key Outputs**:
- Complete data model with SQLAlchemy table definitions
- Business rules module design (shipping, stock, order status)
- API endpoint specifications
- Database schema with relationships
- Order code generation algorithm

#### ⏭️ Non-Functional Requirements - SKIP
**Status**: Skip
**Rationale**:
- Stack is fixed per docs/TECH_STACK.md (no tech selection needed)
- Performance targets already specified (Lighthouse: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1)
- Accessibility target specified (Lighthouse ≥90)
- SEO target specified (Lighthouse ≥95)
- Security requirements clear (non-guessable order codes, validation)
- Motion requirements detailed in research brief
- No NFR ambiguity requiring separate analysis
- Per user direction: "Skip Non-Functional Requirements (stack is fixed)"

#### ⏭️ Non-Functional Requirements Design - SKIP
**Status**: Skip (dependent on NFR stage)
**Rationale**:
- NFR stage skipped, so NFR Design not applicable
- Performance patterns already specified (lazy loading, code splitting, skeletons)
- Security patterns clear (validation, non-guessable codes)
- Accessibility patterns specified (semantic HTML, ARIA labels, keyboard nav)
- Per user direction: "Skip NFR Design (stack is fixed)"

#### ⏭️ Infrastructure Design - SKIP
**Status**: Skip
**Rationale**:
- Local development only (no deployment)
- Infrastructure is minimal: SQLite file, local npm dev server
- No cloud resources, containers, or deployment pipelines needed
- npm scripts handle all orchestration (dev, test, seed)
- Per user direction: "Skip Infrastructure Design (local deployment only)"

#### ✅ Implementation - EXECUTE (ALWAYS)
**Status**: Execute in two parts (Planning + Generation)
**Rationale**: Core implementation phase, always required

**Implementation Strategy**:
- **Single Unit of Work**: Entire application as one cohesive unit
- **12-Step Sequence**: Follow user-specified implementation order
- **Stop After Each Step**: Report changes, test status, wait for team commit
- **Clear Commit Points**: Each step ends with defined commit message (team commits, not agent)
- **SEO-First Approach**: Build URL structure, semantic HTML, landmarks from step 1-3
- **Test-Driven**: Write tests with the code they test
  - Business rules (shipping, stock) with pytest in step 4
  - Order status transitions with pytest in step 5
  - E2E test written in step 5, kept passing in steps 6-12
  - Structured data with Vitest in step 11
  - robots.txt and sitemap.xml with pytest in step 11

**Part 1 - Planning**:
- Detailed implementation plan with checkboxes for each of 12 steps
- Task breakdown per step with file creation checklist
- Dependencies and order verification
- User approval before code generation

**Part 2 - Generation**:
- Execute approved plan step by step (12 steps)
- **Stop after each step**: Report what was built, which files changed, whether `npm test` passes
- **Wait for user approval**: Team reviews and commits each step before next step starts
- Mark checkboxes as work completes
- Maintain E2E test passing from step 5 onwards (verify no regression)

#### ✅ Build and Verify - EXECUTE (ALWAYS)
**Status**: Execute
**Rationale**: Verification phase, always required

**Verification Activities**:
1. **Build Instructions**: Document for `npm install`, `npm run dev`, `npm run seed`
2. **Unit Tests**: 
   - Backend: pytest for shipping, stock, order status rules, sitemap, robots.txt
   - Frontend: Vitest for components, structured data generation
3. **Integration Tests**: API endpoint testing
4. **E2E Tests**: Playwright test for complete order flow with reduced motion
5. **Lighthouse Audits**: 
   - Run on home page (target: SEO 95+, A11y 90+)
   - Run on one product page (target: SEO 95+, A11y 90+)
   - Report scores
6. **Console Checks**: No errors or React warnings
7. **Success Criteria Verification**: All 47 criteria checked
8. **Test Database**: Confirm tests use separate database

---

### OPERATE PHASE

#### ⏭️ Operate - PLACEHOLDER
**Status**: Placeholder for future
**Rationale**: No deployment phase required (local only)

---

## Implementation Order (12 Steps with Commit Points)

### Step 1: Project Skeleton
**Scope**: Foundation infrastructure
- Root package.json with 4 npm commands
- Backend: FastAPI, SQLAlchemy, database initialization
- Frontend: React 19, TypeScript, Vite, routing
- Order code generator (TO-XXXXXX)
- Seed data loader
- Vietnamese paths, html lang="vi", semantic landmarks
- **Commit**: "Project skeleton with working commands"

### Step 2: Home Page
**Scope**: Main product browsing interface
- Product grid with semantic list markup
- Real links with href (not click handlers)
- Fixed image sizes (width/height/aspect-ratio)
- One h1 per page
- Search (query param), category filter (links to /danh-muc/<slug>), grade filter (query param), sort (query param)
- Brand styling (Instrument Sans, colors, spacing)
- **Commit**: "Home page with search, filters, sort"

### Step 3: Category Landing Pages & Product Page
**Scope**: SEO-friendly pages with semantic HTML
- Category pages: /danh-muc/laptop, /danh-muc/dien-thoai, etc.
- Product page: /san-pham/<id>-<slug> with slug validation/redirect
- Full grade descriptions and tooltips
- Battery labels (Tốt/Khá/Đã chai)
- Breadcrumbs as semantic nav
- Alt text, eager loading, fetchpriority="high"
- **Commit**: "Category pages and product page"

### Step 4: Cart
**Scope**: Shopping cart functionality
- Backend business rules module: shipping and stock rules with pytest tests
- Backend endpoint: cart quote (subtotal, shipping, total calculation)
- Cart icon in header with count
- Cart page /gio-hang
- Quantity adjustments, remove items
- Deleted product detection and notification
- Subtotal/shipping/total from backend, free shipping progress bar
- Zustand with persist middleware
- **Tests**: pytest for shipping rules (all scenarios), pytest for stock rules (all scenarios)
- **Commit**: "Shopping cart with persistence"

### Step 5: Checkout & Confirmation
**Scope**: Order creation flow
- Checkout form /thanh-toan with validation
- Order creation with TO-XXXXXX code generation
- Stock update using rules from step 4
- Order status transition rules (added to business rules module) with pytest tests
- Confirmation page /don-hang/<code> (shows code, items, total only)
- **E2E Test**: Playwright test for complete order flow (place order, verify stock decrease, verify order in admin)
- **Tests**: pytest for order status transitions (valid, invalid, restock on Cancelled, final states)
- **Commit**: "Checkout and order creation"

### Step 6: Admin Products
**Scope**: Product management interface
- Product table /admin/san-pham
- Add, edit, delete with confirmation
- Snapshot preservation for deleted products in orders
- **Commit**: "Admin product management"

### Step 7: Admin Orders
**Scope**: Order management interface
- Order table /admin/don-hang (newest first)
- Order details
- Status changes with validation (New→Shipping/Cancelled, final states)
- Restock on cancelled (handles deleted products) using rules from step 5
- **Verify**: E2E test still passes (no regression)
- **Commit**: "Admin order management"

### Step 8: Extras
**Scope**: Additional features
- Order lookup /tra-cuu-don-hang (shows code, date, total, status)
- Admin overview /admin (revenue, order count, low stock list)
- **Verify**: E2E test still passes (no regression)
- **Commit**: "Order lookup and admin overview"

### Step 9: Motion Polish
**Scope**: Animation and transitions
- motion/react animations
- React 19 ViewTransition
- Staggered grid, layout animations
- Battery bar fill and count-up
- Cart animations, admin animations
- Loading skeletons
- MotionConfig reducedMotion="user"
- Playwright reducedMotion: 'reduce'
- **Verify**: E2E test still passes (animations don't break checkout)
- **Commit**: "Animation and motion design"

### Step 10: Compare Feature
**Scope**: Custom comparison feature
- Selection UI on product cards
- Slide-up comparison tray
- Side-by-side display (up to 3 devices)
- Grade, battery, price, stock comparison
- **Verify**: E2E test still passes (Compare feature doesn't break checkout)
- **Commit**: "Compare feature"

### Step 11: SEO Metadata & Crawl Control
**Scope**: Search engine optimization
- React 19 metadata (title, meta, link) per page
- Canonical links, Open Graph, Twitter card
- JSON-LD structured data with Vitest test
- robots.txt endpoint with pytest test
- sitemap.xml endpoint with pytest test
- Vite proxy config
- Noindex on appropriate pages
- **Tests**: Vitest for structured data generation, pytest for robots.txt and sitemap.xml
- **Verify**: E2E test still passes (SEO additions don't break checkout)
- **Commit**: "SEO metadata and crawl control"

### Step 12: Final Testing & Polish
**Scope**: Verification and quality assurance
- All pytest tests pass (shipping, stock, order status, robots.txt, sitemap.xml)
- All Vitest tests pass (structured data, components)
- Playwright E2E test passes (complete order flow with reduced motion)
- Lighthouse audits on home page and one product page (SEO 95+, A11y 90+)
- Console check (no errors/warnings)
- Verify all 47 success criteria
- Document any deviations or notes
- **Commit**: "Final tests and polish"

---

## Estimated Timeline

**Total Phases to Execute**: 4 (Delivery Planning, Functional Design, Implementation, Build & Verify)
**Total Implementation Steps**: 12 (with clear commit points)

**Estimated Duration**: This is team's own build (not event-timed), paced for quality
- Functional Design: Focused session on data model and business rules
- Implementation Planning: Detailed plan with checkboxes
- Implementation Generation: 12 steps executed sequentially with verification
- Build & Verify: Comprehensive testing and Lighthouse audits

**Pacing Strategy**: Can be committed in clear steps, allowing for review after each commit point

---

## Success Criteria Summary

**47 Total Criteria** organized as:

### Core Functionality (12 criteria)
- npm commands work (install, dev, seed, test)
- Home page shows all 10 devices correctly
- Search, filter, sort work
- Complete purchase flow works
- Stock decreases, order appears in admin
- Shipping and total calculated correctly
- Sold-out and over-stock prevented

### Admin Functionality (4 criteria)
- Add, edit products
- Changes reflect immediately in store
- View orders with details

### Extra Features (10 criteria)
- Sort by price and battery
- Cart persistence
- Phone and email validation
- Delete product with confirmation
- Change order status
- Cancelled orders restock
- Order lookup by phone
- Admin overview metrics
- Compare feature

### SEO & Accessibility (7 criteria)
- Readable URLs with correct structure
- Metadata on all pages
- Structured data (Product, BreadcrumbList, Organization, WebSite)
- robots.txt and sitemap.xml
- Semantic HTML
- Lighthouse SEO ≥95
- Lighthouse Accessibility ≥90

### Quality & UX (14 criteria)
- All animations working per spec
- Reduced motion respected
- Brand guidelines followed
- Vietnamese interface
- No console errors or React warnings
- Data persists across restarts
- npm run seed resets correctly
- All tests pass (pytest, Vitest, Playwright)
- Shipping, stock, order status tests
- Structured data test
- Sitemap and robots.txt tests
- E2E test passes

---

## Risk Mitigation

### Technical Risks
- **React 19 ViewTransition**: Mitigation: Use React 19.3+, avoid React Router legacy prop
- **Motion Performance**: Mitigation: Only transform/opacity, reduced motion support
- **Vietnamese Text**: Mitigation: Use proper UTF-8 encoding, test display
- **Order Code Uniqueness**: Mitigation: Database constraint, retry on collision

### Process Risks
- **Scope Creep**: Mitigation: Stick to 12-step plan, clear commit points
- **Testing Coverage**: Mitigation: Write tests alongside business rules (step 5)
- **SEO Verification**: Mitigation: Lighthouse audits in Build & Verify phase

---

## Quality Gates

### After Functional Design
- Data model reviewed and approved
- Business rules clearly specified
- API contract defined

### After Each Implementation Step
- Code works as specified
- No console errors
- Relevant tests pass

### After Build & Verify
- All 47 success criteria met
- Lighthouse targets achieved (SEO 95+, A11y 90+)
- All tests pass (pytest, Vitest, Playwright)
- No console errors or React warnings

---

## Notes

- **No Commits by Agent**: Team handles commits at each defined commit point
- **Single Unit**: Entire application built as one cohesive unit
- **SEO First**: URL structure and semantic HTML built from steps 1-3, not retrofitted
- **Vietnamese Interface**: Throughout all steps
- **Clear Handoffs**: Each step has explicit commit message for team review
- **Test Coverage**: Business rules tested as they're built (step 5)
- **Motion Last**: Polish animations after core functionality (step 9)
- **Verification Final**: Comprehensive checks in step 12

---

## End of Execution Plan
