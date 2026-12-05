import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import "./styles/index.css";
import App from "./App";
import { CartProvider } from "./lib/cart";
import { CompareProvider } from "./lib/compare";
import { ToastProvider } from "./components/Toast";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CartProvider>
          <CompareProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </CompareProvider>
        </CartProvider>
      </BrowserRouter>
    </QueryClientProvider>
    </MotionConfig>
  </StrictMode>,
);
