import { useMeta } from "../lib/queries";

export function DemoBanner() {
  const { data } = useMeta();
  if (!data?.demo) return null;
  return (
    <div className="bg-midnight px-4 py-2 text-center text-[0.8125rem] text-seamist">
      Bản demo trực tuyến: dữ liệu đặt về mẫu khi máy chủ khởi động lại.
    </div>
  );
}
