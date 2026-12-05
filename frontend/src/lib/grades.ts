import type { Grade, Status } from "./api";

// One colour per grade, in the BRAND.md order Sea Green, Marigold, Coral, then Cerulean.
export const GRADE_STYLE: Record<Grade, string> = {
  A: "bg-sea text-midnight",
  B: "bg-marigold text-midnight",
  C: "bg-coral text-midnight",
  Parts: "bg-cerulean-ink text-white",
};

export const GRADE_MEANING: Record<Grade, string> = {
  A: "Như mới, gần như không có dấu hiệu đã dùng.",
  B: "Trầy nhẹ, có vài vết dùng nhỏ, không ảnh hưởng sử dụng.",
  C: "Trầy rõ, vết xước dễ thấy, máy vẫn chạy tốt.",
  Parts: "Lấy linh kiện, không bảo đảm máy hoạt động đầy đủ.",
};

export const STATUS_LABEL: Record<Status, string> = {
  New: "Mới", Shipping: "Đang giao", Completed: "Hoàn tất", Cancelled: "Đã huỷ",
};

export const STATUS_DOT: Record<Status, string> = {
  New: "bg-cerulean-ink", Shipping: "bg-marigold", Completed: "bg-sea", Cancelled: "bg-track",
};
