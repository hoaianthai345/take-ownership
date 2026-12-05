import type { Grade, Status } from "./api";

// One colour per grade, in the BRAND.md order Sea Green, Marigold, Coral, then Cerulean.
export const GRADE_STYLE: Record<Grade, string> = {
  A: "bg-sea text-midnight",
  B: "bg-marigold text-midnight",
  C: "bg-coral text-midnight",
  Parts: "bg-cerulean-ink text-white",
};

export const GRADE_MEANING: Record<Grade, string> = {
  A: "Like new, with almost no signs of use.",
  B: "Light wear, a few small marks that don't affect use.",
  C: "Visible wear, easy-to-see scratches, works well.",
  Parts: "For parts, not guaranteed to work fully.",
};

export const STATUS_LABEL: Record<Status, string> = {
  New: "New", Shipping: "Shipping", Completed: "Completed", Cancelled: "Cancelled",
};

export const STATUS_DOT: Record<Status, string> = {
  New: "bg-cerulean-ink", Shipping: "bg-marigold", Completed: "bg-sea", Cancelled: "bg-track",
};

// Interface names for the seed's category slugs (the seed's own names stay Vietnamese).
export const CATEGORY_NAMES: Record<string, string> = {
  laptop: "Laptop", "dien-thoai": "Phone", "may-tinh-bang": "Tablet", "phu-kien": "Accessory",
};

// English messages for the fields the backend rejects (its own messages are Vietnamese).
export const SERVER_MESSAGE: Record<string, string> = {
  name: "Please enter your full name",
  phone: "Phone number is 10 digits starting with 0",
  email: "Email should look like name@domain.com",
  address: "Please enter your delivery address",
};
