import { useEffect, useRef, type ReactNode } from "react";

// A confirmation dialog on the native <dialog> element (no window.confirm, so tests don't block).
export function Modal({ open, title, children, onClose }: {
  open: boolean; title: string; children: ReactNode; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title}
      className="m-auto w-[28rem] max-w-[calc(100vw-2rem)] rounded-3xl bg-white p-8 text-midnight shadow-[0_24px_64px_rgb(7_59_76/0.25)] backdrop:bg-midnight/40">
      <h2 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h2>
      <div className="mt-3 text-[0.875rem] text-muted">{children}</div>
    </dialog>
  );
}
