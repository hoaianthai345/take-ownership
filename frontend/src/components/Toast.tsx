import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

const ToastContext = createContext<(msg: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; key: number } | null>(null);
  const show = useCallback((text: string) => {
    const key = Date.now();
    setMsg({ text, key });
    setTimeout(() => setMsg((m) => (m?.key === key ? null : m)), 2400);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {msg && (
          <div key={msg.key} className="toast-in flex items-center gap-2 rounded-full bg-midnight px-5 py-3 text-[0.875rem] text-white shadow-[0_12px_32px_rgb(7_59_76/0.25)]">
            <Check size={16} className="text-sea" /> {msg.text}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
