import { ImageOff } from "lucide-react";
import { imageUrl } from "../lib/api";

// Seed photos range from 0.65 to 1.78 in aspect ratio, some cut out on white, some shot on
// desks and in rooms. An "ambient fill" frame makes them read as one set: the same photo,
// blurred and softened toward the page colour, fills the frame; the full device sits on top,
// never cropped. Every frame is the same shape, whatever the photo.
export function ProductImage({ image, name, id, className = "", soldOut = false, priority = false }: {
  image: string | null; name: string; id: string; className?: string; soldOut?: boolean; priority?: boolean;
}) {
  const url = imageUrl(image);
  return (
    <div className={`photo relative isolate overflow-hidden bg-page ${soldOut ? "grayscale" : ""} ${className}`}
      style={{ viewTransitionName: `product-${id}` }}>
      {url ? (
        <>
          <img src={url} alt="" aria-hidden className="absolute inset-0 -z-10 size-full scale-125 object-cover opacity-80 blur-2xl saturate-[1.15]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-page/45" />
          <div className="absolute inset-0 grid place-items-center p-[8%]">
            <img src={url} alt={name} loading={priority ? "eager" : "lazy"} decoding="async"
              className={`photo-main max-h-full max-w-full rounded-[14px] object-contain shadow-[0_20px_40px_-12px_rgb(7_59_76/0.35)] ${soldOut ? "opacity-60" : ""}`} />
          </div>
        </>
      ) : (
        <div className="grid size-full place-items-center text-muted">
          <div className="flex flex-col items-center gap-2">
            <ImageOff size={28} strokeWidth={1.5} />
            <span className="text-[0.8125rem]">Chưa có ảnh</span>
          </div>
        </div>
      )}
    </div>
  );
}
