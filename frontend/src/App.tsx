import { BrowserRouter, Routes, Route } from 'react-router';

// Page components (placeholders for now, will be implemented in later steps)
function HomePage() {
  return (
    <main>
      <div className="container">
        <h1>Thiết bị tân trang chất lượng</h1>
        <p>Home page - coming in Step 2</p>
      </div>
    </main>
  );
}

function CategoryPage() {
  return (
    <main>
      <div className="container">
        <h1>Category</h1>
        <p>Category page - coming in Step 3</p>
      </div>
    </main>
  );
}

function ProductPage() {
  return (
    <main>
      <div className="container">
        <h1>Product</h1>
        <p>Product page - coming in Step 3</p>
      </div>
    </main>
  );
}

function CartPage() {
  return (
    <main>
      <div className="container">
        <h1>Giỏ hàng</h1>
        <p>Cart page - coming in Step 4</p>
      </div>
    </main>
  );
}

function CheckoutPage() {
  return (
    <main>
      <div className="container">
        <h1>Thanh toán</h1>
        <p>Checkout page - coming in Step 5</p>
      </div>
    </main>
  );
}

function OrderConfirmationPage() {
  return (
    <main>
      <div className="container">
        <h1>Đặt hàng thành công</h1>
        <p>Order confirmation - coming in Step 5</p>
      </div>
    </main>
  );
}

function OrderLookupPage() {
  return (
    <main>
      <div className="container">
        <h1>Tra cứu đơn hàng</h1>
        <p>Order lookup - coming in Step 8</p>
      </div>
    </main>
  );
}

function ComparePage() {
  return (
    <main>
      <div className="container">
        <h1>So sánh</h1>
        <p>Compare page - coming in Step 10</p>
      </div>
    </main>
  );
}

function AdminOverviewPage() {
  return (
    <main>
      <div className="container">
        <h1>Tổng quan</h1>
        <p>Admin overview - coming in Step 8</p>
      </div>
    </main>
  );
}

function AdminProductsPage() {
  return (
    <main>
      <div className="container">
        <h1>Quản lý sản phẩm</h1>
        <p>Admin products - coming in Step 6</p>
      </div>
    </main>
  );
}

function AdminOrdersPage() {
  return (
    <main>
      <div className="container">
        <h1>Quản lý đơn hàng</h1>
        <p>Admin orders - coming in Step 7</p>
      </div>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main>
      <div className="container">
        <h1>Không tìm thấy trang</h1>
        <p>404 - Page not found</p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Store routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/danh-muc/:slug" element={<CategoryPage />} />
        <Route path="/san-pham/:idSlug" element={<ProductPage />} />
        <Route path="/gio-hang" element={<CartPage />} />
        <Route path="/thanh-toan" element={<CheckoutPage />} />
        <Route path="/don-hang/:code" element={<OrderConfirmationPage />} />
        <Route path="/tra-cuu-don-hang" element={<OrderLookupPage />} />
        <Route path="/so-sanh" element={<ComparePage />} />
        
        {/* Admin routes */}
        <Route path="/admin" element={<AdminOverviewPage />} />
        <Route path="/admin/san-pham" element={<AdminProductsPage />} />
        <Route path="/admin/don-hang" element={<AdminOrdersPage />} />
        
        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
