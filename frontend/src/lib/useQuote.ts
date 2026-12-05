import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { useCart } from "./cart";

// Totals always come from the backend (the source of truth for prices and shipping).
export function useQuote() {
  const { lines } = useCart();
  return useQuery({
    queryKey: ["quote", lines],
    queryFn: () => api.quote(lines),
    enabled: lines.length > 0,
    placeholderData: (prev) => prev,
  });
}
