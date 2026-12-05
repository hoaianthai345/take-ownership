# Frontend Components: Take Ownership Web Shop

## Overview
This document defines the React component architecture, state management, and API integration for the Take Ownership web shop frontend.

---

## 1. Component Hierarchy

### Application Structure
```
App
├── Router
│   ├── Layout (store/admin wrapper)
│   ├── Store Routes
│   │   ├── HomePage
│   │   ├── CategoryPage
│   │   ├── ProductPage
│   │   ├── CartPage
│   │   ├── CheckoutPage
│   │   ├── OrderConfirmationPage
│   │   ├── OrderLookupPage
│   │   ├── ComparePage
│   │   └── NotFoundPage
│   └── Admin Routes (lazy-loaded)
│       ├── AdminLayout
│       ├── AdminOverviewPage
│       ├── AdminProductsPage
│       └── AdminOrdersPage
└── Global Providers
    ├── QueryClientProvider (React Query)
    ├── MotionConfig (reducedMotion)
    └── CartProvider (zustand)
```

---

## 2. Page Components

### 2.1 HomePage

**Route**: `/`

**Responsibilities**:
- Display product grid with filters and search
- Handle category filter (navigates to category pages)
- Handle grade filter and sort (query params)
- Show loading skeletons
- Staggered card animations

**Component Structure**:
```tsx
export default function HomePage() {
  // State
  const [searchQuery, setSearchQuery] = useState("")
  const [gradeFilter, setGradeFilter] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<string | null>(null)
  
  // Data fetching
  const { data: products, isLoading } = useProducts({
    search: searchQuery,
    grade: gradeFilter,
    sort: sortBy
  })
  
  return (
    <main>
      <Header />
      <h1>Thiết bị tân trang chất lượng</h1>
      <SearchBar value={searchQuery} onChange={setSearchQuery} />
      <FilterBar
        categories={categories}
        grades={grades}
        selectedGrade={gradeFilter}
        onGradeChange={setGradeFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />
      <ProductGrid products={products} isLoading={isLoading} />
      <Footer />
    </main>
  )
}
```

**Props**: None (reads from URL query params)

**State**:
- `searchQuery`: string (from ?q= param)
- `gradeFilter`: string | null (from ?grade= param)
- `sortBy`: string | null (from ?sort= param)

**API Integration**:
- `GET /api/products?search=&grade=&sort=`
- Uses React Query with caching

---

### 2.2 CategoryPage

**Route**: `/danh-muc/:slug`

**Responsibilities**:
- Display products for specific category
- Unique h1 per category
- Breadcrumbs
- Support search, grade filter, sort

**Component Structure**:
```tsx
export default function CategoryPage() {
  const { slug } = useParams()
  const category = getCategoryBySlug(slug)
  
  const { data: products, isLoading } = useProducts({
    category: slug,
    // ... other filters
  })
  
  return (
    <main>
      <Header />
      <Breadcrumbs items={[
        { label: "Trang chủ", href: "/" },
        { label: category.name, href: `/danh-muc/${slug}` }
      ]} />
      <h1>{category.name}</h1>
      <FilterBar />
      <ProductGrid products={products} isLoading={isLoading} />
      <Footer />
    </main>
  )
}
```

---

### 2.3 ProductPage

**Route**: `/san-pham/:id-:slug`

**Responsibilities**:
- Display product details
- Handle slug validation and redirect
- Add to cart functionality
- Battery animation
- ViewTransition from grid

**Component Structure**:
```tsx
export default function ProductPage() {
  const { id, slug } = useParams()
  const { data: product, isLoading } = useProduct(id)
  const { mutate: addToCart } = useAddToCart()
  const [quantity, setQuantity] = useState(1)
  
  // Slug validation
  useEffect(() => {
    if (product && slug !== generateSlug(product.name)) {
      navigate(`/san-pham/${id}-${generateSlug(product.name)}`, { replace: true })
    }
  }, [product, slug])
  
  const handleAddToCart = () => {
    addToCart({ productId: id, quantity }, {
      onSuccess: () => {
        // Show photo fly animation
        // Update cart count
      }
    })
  }
  
  return (
    <main>
      <Header />
      <Breadcrumbs />
      <article>
        <ViewTransition name={`product-${id}`}>
          <img
            src={product.image}
            alt={`${product.name}, loại ${product.grade}`}
            loading="eager"
            fetchPriority="high"
          />
        </ViewTransition>
        <h1>{product.name}</h1>
        <GradeBadge grade={product.grade} showDescription />
        <BatteryDisplay battery={product.battery} animated />
        <MoneyDisplay amount={product.price} />
        <StockDisplay stock={product.stock} />
        <p>{product.description}</p>
        <QuantityPicker
          value={quantity}
          max={product.stock}
          onChange={setQuantity}
        />
        <AddToCartButton
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        />
      </article>
      <Footer />
    </main>
  )
}
```

---

### 2.4 CartPage

**Route**: `/gio-hang`

**Responsibilities**:
- Display cart items (from backend quote)
- Quantity adjustments
- Remove items (no confirmation, immediate collapse)
- Show totals and free shipping progress
- Get all prices from backend

**Component Structure**:
```tsx
export default function CartPage() {
  const { items, updateQuantity, removeItem } = useCart()
  const { data: quote, isLoading } = useCartQuote(items)
  
  // Show notifications for removed/adjusted items
  useEffect(() => {
    if (quote?.lines) {
      quote.lines.forEach(line => {
        if (line.notice === 'removed') {
          toast.error(`${line.name} đã bị xóa và đã được loại khỏi giỏ hàng`)
          removeItem(line.product_id)
        } else if (line.notice === 'adjusted') {
          toast.warning(`${line.name}: Chỉ còn ${line.available_stock} sản phẩm`)
          updateQuantity(line.product_id, line.available_stock)
        }
      })
    }
  }, [quote])
  
  if (isLoading) return <CartSkeleton />
  
  return (
    <main>
      <Header />
      <h1>Giỏ hàng</h1>
      {items.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <CartItemList
            lines={quote.lines}
            onUpdateQuantity={updateQuantity}
            onRemove={removeItem}  // No confirmation dialog
          />
          <CartSummary
            subtotal={quote.subtotal}
            shipping={quote.shipping}
            total={quote.total}
            amountToFreeShipping={quote.amount_to_free_shipping}
          />
          <CheckoutButton disabled={items.length === 0} />
        </>
      )}
      <Footer />
    </main>
  )
}
```

**State Management** (zustand):
```typescript
interface CartItem {
  product_id: string
  quantity: number
}

interface CartStore {
  items: CartItem[]  // Only product_id and quantity, no prices
  addItem: (productId: string, quantity: number) => void
  updateQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (productId, quantity) => {
        const existing = get().items.find(item => item.product_id === productId)
        if (existing) {
          set({
            items: get().items.map(item =>
              item.product_id === productId
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          })
        } else {
          set({ items: [...get().items, { product_id: productId, quantity }] })
        }
      },
      updateQuantity: (productId, quantity) => {
        set({
          items: get().items.map(item =>
            item.product_id === productId ? { ...item, quantity } : item
          )
        })
      },
      removeItem: (productId) => {
        set({ items: get().items.filter(item => item.product_id !== productId) })
      },
      clearCart: () => set({ items: [] })
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage)
    }
  )
)
```

**Backend Cart Quote Endpoint** (POST /api/cart/quote):
- Takes: `[{ product_id, quantity }]`
- Returns:
  - `lines`: Array of line items with:
    - `product_id`, `name`, `image`, `unit_price`, `quantity`, `line_total`
    - `available_stock`
    - `notice`: "removed" | "adjusted" | null
  - `subtotal`: number (VND)
  - `shipping`: number (VND)
  - `total`: number (VND)
  - `amount_to_free_shipping`: number (VND, 0 if already free)

**Frontend never calculates money**: All prices, totals, and shipping come from backend

---

### 2.5 CheckoutPage

**Route**: `/thanh-toan`

**Responsibilities**:
- Display order summary
- Customer information form with validation
- Place order
- Navigate to confirmation

**Component Structure**:
```tsx
export default function CheckoutPage() {
  const { items, clearCart } = useCart()
  const { data: cartTotals } = useCartTotals(items)
  const { mutate: createOrder } = useCreateOrder()
  
  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema)
  })
  
  const onSubmit = (data: CheckoutForm) => {
    createOrder({
      ...data,
      items: items.map(item => ({ productId: item.productId, quantity: item.quantity }))
    }, {
      onSuccess: (orderCode) => {
        clearCart()
        navigate(`/don-hang/${orderCode}`)
      }
    })
  }
  
  return (
    <main>
      <Header />
      <h1>Thanh toán</h1>
      <div className="checkout-layout">
        <OrderSummary items={items} totals={cartTotals} />
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Input
            {...form.register("customerName")}
            label="Họ và tên"
            error={form.formState.errors.customerName}
          />
          <Input
            {...form.register("customerPhone")}
            label="Số điện thoại"
            error={form.formState.errors.customerPhone}
          />
          <Input
            {...form.register("customerEmail")}
            label="Email"
            error={form.formState.errors.customerEmail}
          />
          <Textarea
            {...form.register("deliveryAddress")}
            label="Địa chỉ giao hàng"
            error={form.formState.errors.deliveryAddress}
          />
          <PlaceOrderButton type="submit" loading={form.formState.isSubmitting} />
        </form>
      </div>
      <Footer />
    </main>
  )
}
```

**Validation Schema** (zod):
```typescript
const checkoutSchema = z.object({
  customerName: z.string().trim().min(1, "Họ tên không được để trống").max(255),
  customerPhone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0"),
  customerEmail: z.string().trim().email("Email không đúng định dạng"),
  deliveryAddress: z.string().trim().min(1, "Địa chỉ không được để trống")
})
```

**Validation Rules**:
- All fields required (empty string after trim shows error)
- Phone: exactly 10 digits starting with 0
- Email: valid format (name@domain.com)
- Address: no minimum length, just not empty after trim

---

### 2.6 OrderConfirmationPage

**Route**: `/don-hang/:orderCode`

**Responsibilities**:
- Display order confirmation
- Show order code with animation
- Show order items and totals
- Do NOT show customer personal info

**Component Structure**:
```tsx
export default function OrderConfirmationPage() {
  const { orderCode } = useParams()
  const { data: order, isLoading } = useOrder(orderCode)
  
  if (isLoading) return <LoadingSkeleton />
  if (!order) return <NotFoundPage />
  
  return (
    <main>
      <Header />
      <h1>Đặt hàng thành công</h1>
      <SuccessAnimation />
      <OrderCode code={order.orderCode} animated />
      <OrderItemsTable items={order.items} />
      <OrderTotals
        subtotal={order.subtotal}
        shipping={order.shippingFee}
        total={order.total}
      />
      <BackToHomeButton />
      <Footer />
    </main>
  )
}
```

---

### 2.7 OrderLookupPage

**Route**: `/tra-cuu-don-hang`

**Responsibilities**:
- Phone number input
- Display orders for phone
- Link to order details

**Component Structure**:
```tsx
export default function OrderLookupPage() {
  const [phone, setPhone] = useState("")
  const { data: orders, mutate: lookupOrders } = useLookupOrders()
  
  const handleLookup = () => {
    if (validatePhone(phone)) {
      lookupOrders(phone)
    }
  }
  
  return (
    <main>
      <Header />
      <h1>Tra cứu đơn hàng</h1>
      <form onSubmit={(e) => { e.preventDefault(); handleLookup() }}>
        <Input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          label="Số điện thoại"
          placeholder="0901234567"
        />
        <LookupButton type="submit" />
      </form>
      {orders && (
        orders.length > 0 ? (
          <OrdersTable orders={orders} />
        ) : (
          <NoOrdersMessage />
        )
      )}
      <Footer />
    </main>
  )
}
```

---

### 2.8 ComparePage

**Route**: `/so-sanh`

**Responsibilities**:
- Display up to 3 selected products side by side
- Show grade, battery, price, stock comparison
- Links to product pages
- Remove from comparison

**Component Structure**:
```tsx
export default function ComparePage() {
  const { compareIds, removeFromCompare } = useCompare()
  const { data: products } = useProducts({ ids: compareIds })
  
  return (
    <main>
      <Header />
      <h1>So sánh sản phẩm</h1>
      {products.length === 0 ? (
        <EmptyCompare />
      ) : (
        <ComparisonTable products={products} onRemove={removeFromCompare} />
      )}
      <Footer />
    </main>
  )
}
```

**Compare State** (zustand):
```typescript
interface CompareStore {
  compareIds: string[]
  addToCompare: (productId: string) => void
  removeFromCompare: (productId: string) => void
  clearCompare: () => void
}

export const useCompare = create<CompareStore>((set, get) => ({
  compareIds: [],
  addToCompare: (productId) => {
    const current = get().compareIds
    if (current.length < 3 && !current.includes(productId)) {
      set({ compareIds: [...current, productId] })
    }
  },
  removeFromCompare: (productId) => {
    set({ compareIds: get().compareIds.filter(id => id !== productId) })
  },
  clearCompare: () => set({ compareIds: [] })
}))
```

---

## 3. Shared Components

### 3.1 Header

**Responsibilities**:
- Site logo and navigation
- Cart icon with count
- Category navigation links

**Component**:
```tsx
export function Header() {
  const { items } = useCart()
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  
  return (
    <header>
      <nav>
        <Link to="/">Take Ownership</Link>
        <Link to="/danh-muc/laptop">Laptop</Link>
        <Link to="/danh-muc/dien-thoai">Điện thoại</Link>
        <Link to="/danh-muc/may-tinh-bang">Máy tính bảng</Link>
        <Link to="/danh-muc/phu-kien">Phụ kiện</Link>
        <Link to="/gio-hang" aria-label={`Giỏ hàng, ${totalItems} sản phẩm`}>
          <CartIcon />
          {totalItems > 0 && <CartBadge count={totalItems} />}
        </Link>
      </nav>
    </header>
  )
}
```

---

### 3.2 GradeBadge

**Responsibilities**:
- Display grade badge with correct color
- Show tooltip with grade description

**Component**:
```tsx
interface GradeBadgeProps {
  grade: "A" | "B" | "C" | "Parts"
  showDescription?: boolean
}

export function GradeBadge({ grade, showDescription }: GradeBadgeProps) {
  const gradeInfo = {
    A: {
      label: "Như mới",
      description: "Gần như không có dấu hiệu sử dụng, mọi chức năng hoạt động tốt.",
      color: "seagreen"
    },
    B: {
      label: "Trầy nhẹ",
      description: "Có vài vết xước nhỏ, khó thấy khi dùng, mọi chức năng hoạt động tốt.",
      color: "marigold"
    },
    C: {
      label: "Trầy rõ",
      description: "Có vết trầy hoặc cấn thấy rõ, mọi chức năng hoạt động tốt.",
      color: "coral"
    },
    Parts: {
      label: "Lấy linh kiện",
      description: "Có bộ phận hỏng, chỉ bán để lấy linh kiện, không bảo đảm hoạt động.",
      color: "raspberry"
    }
  }
  
  const info = gradeInfo[grade]
  
  return (
    <span
      className={`grade-badge grade-${info.color}`}
      title={`${info.label}: ${info.description}`}
      aria-label={`Loại ${grade}, ${info.label}: ${info.description}`}
    >
      {grade} {info.label}
      {showDescription && <p className="grade-description">{info.description}</p>}
    </span>
  )
}
```

---

### 3.3 BatteryDisplay

**Responsibilities**:
- Show battery percentage and bar
- Label (Tốt/Khá/Đã chai)
- Animated fill and count-up

**Component**:
```tsx
interface BatteryDisplayProps {
  battery: number | null
  animated?: boolean
}

export function BatteryDisplay({ battery, animated }: BatteryDisplayProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [displayValue, setDisplayValue] = useState(animated ? 0 : battery)
  const inView = useInView(ref)
  
  useEffect(() => {
    if (animated && inView && battery !== null) {
      // Animate from 0 to battery value
      const duration = 1000
      const steps = 60
      const increment = battery / steps
      let current = 0
      
      const timer = setInterval(() => {
        current += increment
        if (current >= battery) {
          setDisplayValue(battery)
          clearInterval(timer)
        } else {
          setDisplayValue(Math.floor(current))
        }
      }, duration / steps)
      
      return () => clearInterval(timer)
    }
  }, [inView, battery, animated])
  
  if (battery === null) {
    return <span>-</span>
  }
  
  const label = battery >= 85 ? "Tốt" : battery >= 80 ? "Khá" : "Đã chai"
  
  return (
    <div ref={ref} className="battery-display">
      <div className="battery-bar">
        <motion.div
          className="battery-fill"
          initial={animated ? { width: 0 } : { width: `${battery}%` }}
          animate={inView ? { width: `${battery}%` } : {}}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
      <span className="battery-value">{displayValue}%</span>
      <span className="battery-label">{label}</span>
    </div>
  )
}
```

---

### 3.4 MoneyDisplay

**Responsibilities**:
- Format VND with thousands separator
- Display ₫ symbol

**Component**:
```tsx
interface MoneyDisplayProps {
  amount: number
  className?: string
}

export function MoneyDisplay({ amount, className }: MoneyDisplayProps) {
  const formatted = new Intl.NumberFormat('vi-VN').format(amount)
  
  return (
    <span className={className} style={{ fontFamily: 'JetBrains Mono' }}>
      {formatted} ₫
    </span>
  )
}
```

---

### 3.5 ProductCard

**Responsibilities**:
- Display product in grid
- Link to product page
- Show all key information
- Hover animations
- ViewTransition name

**Component**:
```tsx
import { ViewTransition } from 'react'

interface ProductCardProps {
  product: Product
  index: number
}

export function ProductCard({ product, index }: ProductCardProps) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.035, duration: 0.3 }}
    >
      <Link
        to={`/san-pham/${product.id}-${generateSlug(product.name)}`}
        className="product-card"
      >
        <ViewTransition name={`product-${product.id}`}>
          <img
            src={product.image}
            alt={`${product.name}, loại ${product.grade}`}
            loading={index < 6 ? "eager" : "lazy"}
            decoding="async"
            width="300"
            height="300"
          />
        </ViewTransition>
        <h2>{product.name}</h2>
        <GradeBadge grade={product.grade} />
        <BatteryDisplay battery={product.battery} />
        <MoneyDisplay amount={product.price} />
        <StockDisplay stock={product.stock} />
      </Link>
    </motion.li>
  )
}
```

**ViewTransition Name Rules**:
- Use React's ViewTransition component (import from 'react')
- Same name on product card and product page
- Each name appears only once on screen at a time
- Cart thumbnails, mini cart, compare tray, admin thumbnails do NOT use ViewTransition names (would cause conflicts)

---

## 4. Admin Components

### 4.1 AdminProductsPage

**Route**: `/admin/san-pham`

**Component Structure**:
```tsx
export default function AdminProductsPage() {
  const { data: products } = useProducts()
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  
  return (
    <AdminLayout>
      <h1>Quản lý sản phẩm</h1>
      <AddProductButton onClick={() => setShowAddForm(true)} />
      <ProductTable
        products={products}
        onEdit={setEditingProduct}
        onDelete={(id) => deleteProduct(id)}
      />
      {showAddForm && <ProductForm onClose={() => setShowAddForm(false)} />}
      {editingProduct && (
        <ProductForm
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </AdminLayout>
  )
}
```

---

### 4.2 AdminOrdersPage

**Route**: `/admin/don-hang`

**Component Structure**:
```tsx
export default function AdminOrdersPage() {
  const { data: orders } = useOrders()
  const { mutate: updateStatus } = useUpdateOrderStatus()
  const [expandedOrders, setExpandedOrders] = useState<Set<number>>(new Set())
  
  return (
    <AdminLayout>
      <h1>Quản lý đơn hàng</h1>
      <OrderTable
        orders={orders}
        expandedOrders={expandedOrders}
        onToggleExpand={(id) => {
          const next = new Set(expandedOrders)
          next.has(id) ? next.delete(id) : next.add(id)
          setExpandedOrders(next)
        }}
        onStatusChange={(orderId, newStatus) => {
          updateStatus({ orderId, newStatus })
        }}
      />
    </AdminLayout>
  )
}
```

---

### 4.3 AdminOverviewPage

**Route**: `/admin`

**Component Structure**:
```tsx
export default function AdminOverviewPage() {
  const { data: metrics } = useAdminMetrics()
  
  return (
    <AdminLayout>
      <h1>Tổng quan</h1>
      <div className="metrics-grid">
        <MetricCard
          label="Doanh thu"
          value={metrics.revenue}
          type="money"
          animated
        />
        <MetricCard
          label="Số đơn hàng"
          value={metrics.orderCount}
          type="number"
          animated
        />
        <LowStockCard products={metrics.lowStockProducts} />
      </div>
    </AdminLayout>
  )
}
```

---

## 5. API Integration (React Query)

### Query Keys
```typescript
const queryKeys = {
  products: (filters?: ProductFilters) => ['products', filters],
  product: (id: string) => ['product', id],
  cartTotals: (items: CartItem[]) => ['cartTotals', items],
  order: (orderCode: string) => ['order', orderCode],
  orders: () => ['orders'],
  adminMetrics: () => ['adminMetrics']
}
```

### Custom Hooks
```typescript
// Products
export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: queryKeys.products(filters),
    queryFn: () => api.get('/products', { params: filters })
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => api.get(`/products/${id}`)
  })
}

// Cart Quote (backend is source of all money)
export function useCartQuote(items: CartItem[]) {
  return useQuery({
    queryKey: queryKeys.cartQuote(items),
    queryFn: () => api.post('/cart/quote', items),
    enabled: items.length > 0
  })
}

export function useAddToCart() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: { product_id: string, quantity: number }) =>
      api.post('/cart/add', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartQuote'] })
    }
  })
}

// Orders
export function useCreateOrder() {
  return useMutation({
    mutationFn: (data: CheckoutData) => api.post('/orders', data)
  })
}

export function useOrder(orderCode: string) {
  return useQuery({
    queryKey: queryKeys.order(orderCode),
    queryFn: () => api.get(`/orders/${orderCode}`)
  })
}

// Admin
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: { orderId: number, newStatus: string }) =>
      api.patch(`/orders/${data.orderId}/status`, { status: data.newStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders() })
    }
  })
}
```

---

## 6. Motion & Animation

### Global Motion Config
```tsx
<MotionConfig reducedMotion="user">
  <App />
</MotionConfig>
```

### ViewTransition Setup
```tsx
import { ViewTransition } from 'react'

// In product card
<ViewTransition name={`product-${product.id}`}>
  <img src={product.image} alt={...} />
</ViewTransition>

// In product page
<ViewTransition name={`product-${id}`}>
  <img src={product.image} alt={...} />
</ViewTransition>

// React Router setup: DO NOT use legacy viewTransition prop
// Use React 19's ViewTransition component from 'react'
// Each name appears only once on screen at a time
```

### Animation Variants
```typescript
export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
}

export const slideUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 }
}

export const staggerChildren = {
  animate: {
    transition: {
      staggerChildren: 0.035
    }
  }
}
```

---

## End of Frontend Components Document
