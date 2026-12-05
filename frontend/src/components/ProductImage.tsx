import { ImageOff } from "lucide-react";
import { imageUrl } from "../lib/api";

// The photo sits on a page-coloured tile; multiply makes the photos' white backgrounds vanish.
export function ProductImage({ image, name, id, className = "", soldOut = false }: {
  image: string | null; name: string; id: string; className?: string; soldOut?: boolean;
}) {
  const url = imageUrl(image);
  return (
    <div className={`tile ${className}`} style={{ viewTransitionName: `product-${id}` }}>
      {url ? (
        <img src={url} alt={name} className={`tile-img p-[8%] ${soldOut ? "opacity-60 grayscale" : ""}`} loading="lazy" />
      ) : (
        <div className="flex flex-col items-center gap-2 text-muted">
          <ImageOff size={28} />
          <span className="text-[0.8125rem]">Chưa có ảnh</span>
        </div>
      )}
    </div>
  );
}
