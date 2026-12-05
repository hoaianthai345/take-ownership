import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Camera, CameraOff, Mic, PhoneOff, ScanLine, Sparkles, Video, VideoOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ConciergeSession, grabFrame } from "../lib/concierge";
import { EASE } from "../lib/motion";
import { useProducts } from "../lib/queries";
import { useCart } from "../lib/cart";
import { useToast } from "../components/Toast";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { Money } from "../components/Money";
import { ProductImage } from "../components/ProductImage";

type Line = { role: "user" | "assistant" | "seen"; text: string };

// Five bars that move while Ngân speaks and rest while she listens.
function VoiceBars({ on }: { on: boolean }) {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden>
      {[0.55, 1, 0.7, 0.9, 0.5].map((h, i) => (
        <motion.span key={i} className="w-[3px] rounded-full bg-sea"
          animate={on ? { height: [`${h * 30}%`, "100%", `${h * 45}%`, `${h * 90}%`] } : { height: "25%" }}
          transition={on ? { duration: 0.9 + i * 0.07, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" } : { duration: 0.3 }} />
      ))}
    </span>
  );
}
type Status = "idle" | "connecting" | "live" | "ended";

const PROMPTS = [
  "Which laptop under 10 million has the best battery?",
  "Hold your old phone up to the camera and ask what it is worth upgrading to.",
  "What does grade B mean?",
];

export default function Concierge() {
  const { data: status } = useQuery({
    queryKey: ["concierge-status"],
    queryFn: () => fetch("/api/concierge/status").then((r) => r.json() as Promise<{ voice: boolean; vision: boolean; avatar: boolean }>),
    retry: false,
  });
  const { data: products = [] } = useProducts();
  const cart = useCart();
  const toast = useToast();
  const session = useRef<ConciergeSession | null>(null);
  const camRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<Status>("idle");
  const [avatar, setAvatar] = useState<"off" | "loading" | "on">("off");
  const [wantAvatar, setWantAvatar] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [log, setLog] = useState<Line[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [looking, setLooking] = useState(false);

  useEffect(() => () => {
    session.current?.stop();
    (camRef.current?.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
  }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [log]);

  const append = (role: Line["role"], text: string) =>
    setLog((l) => (l.length && l[l.length - 1].role === role && role !== "seen" ? [...l.slice(0, -1), { role, text: l[l.length - 1].text + text }] : [...l, { role, text }]));
  const pick = (ids: string[]) => setPicked((p) => [...ids.filter((id) => !p.includes(id)).reverse(), ...p].slice(0, 4));

  const start = async () => {
    setError(""); setLog([]); setPicked([]);
    const s = new ConciergeSession({
      onStatus: (st) => setState(st),
      onTranscript: append,
      onProducts: pick,
      onSeen: (d, ids) => { setLooking(false); append("seen", d); pick(ids); },
      onSpeaking: setSpeaking,
      onAvatar: setAvatar,
      onError: (m) => { setError(m); setLooking(false); },
    });
    session.current = s;
    try {
      await s.start({ videoId: "advisor-video", audio: audioRef.current!, avatar: wantAvatar && !!status?.avatar });
      if (cart.count) s.context(`Khách đang có ${cart.count} sản phẩm trong giỏ hàng.`);
    } catch {
      setState("idle");
      setError("Microphone access is needed to talk with Ngân.");
    }
  };
  const end = () => { session.current?.stop(); session.current = null; setAvatar("off"); setSpeaking(false); };

  const toggleCam = async () => {
    const v = camRef.current!;
    if (camOn) {
      (v.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
      v.srcObject = null; setCamOn(false); return;
    }
    try {
      v.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: "user" } });
      await v.play(); setCamOn(true);
    } catch { setError("Camera access was refused."); }
  };
  const show = () => {
    const frame = camRef.current && grabFrame(camRef.current);
    if (!frame || !session.current) return;
    setLooking(true);
    session.current.showFrame(frame);
    setTimeout(() => setLooking(false), 8000);
  };

  if (status && !status.voice)
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="page-title">The AI advisor is offline</h1>
        <p className="mt-2 text-[0.875rem] text-muted">It needs an internet connection and API keys in <span className="num">.env</span>. The shop works fully without it.</p>
        <Link to="/so-sanh" className="btn-primary mt-6">Compare devices instead</Link>
      </main>
    );

  const live = state === "live" || state === "connecting";
  const cards = picked.map((id) => products.find((p) => p.id === id)).filter((p) => !!p);

  return (
    <main className="mx-auto max-w-[1360px] px-6 pt-8 pb-24 lg:px-10">
      <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
        <section className="flex flex-col gap-4">
          <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] bg-midnight">
            <video id="advisor-video" autoPlay playsInline className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${avatar === "on" ? "opacity-100" : "opacity-0"}`} />
            <audio ref={audioRef} autoPlay />
            {avatar !== "on" && (
              <div className="absolute inset-0 grid place-items-center">
                <div className="flex flex-col items-center text-center">
                  <div className="relative grid size-36 place-items-center">
                    {live && [0, 1].map((r) => (
                      <motion.span key={r} className="absolute inset-0 rounded-full border-2 border-sea/60"
                        animate={{ scale: [1, 1.6], opacity: [0.6, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: r * 1.1, ease: "easeOut" }} />
                    ))}
                    <motion.div animate={speaking ? { scale: [1, 1.06, 1] } : { scale: 1 }} transition={{ duration: 0.8, repeat: speaking ? Infinity : 0 }}
                      className="relative grid size-36 place-items-center rounded-full bg-sea text-[3.5rem] font-bold text-midnight">N</motion.div>
                  </div>
                  <p className="mt-6 text-2xl font-semibold text-white">Ngân</p>
                  <p className="mt-1 text-[0.875rem] text-seamist">
                    {avatar === "loading" ? "Turning on video" : state === "connecting" ? "Connecting" : live ? "Listening" : "Your Take Ownership advisor"}
                  </p>
                </div>
              </div>
            )}
            <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-midnight/70 px-3 py-1.5 text-[0.8125rem] font-medium text-white backdrop-blur">
              {state === "live" ? <VoiceBars on={speaking} /> : <span className={`size-2 rounded-full ${state === "connecting" ? "bg-marigold" : "bg-seamist/50"}`} />}
              {state === "live" ? (speaking ? "Ngân is speaking" : "Live") : state === "connecting" ? "Connecting" : "Not connected"}
            </div>
            <span className="absolute top-5 right-5 rounded-full bg-midnight/70 px-3 py-1.5 text-[0.75rem] text-seamist backdrop-blur">AI avatar</span>
            <div className={`absolute right-5 bottom-5 w-[34%] overflow-hidden rounded-2xl bg-[#0a4c61] shadow-[0_16px_40px_rgb(0_0_0/0.35)] transition-opacity ${camOn ? "opacity-100" : "pointer-events-none opacity-0"}`}>
              <video ref={camRef} muted playsInline className="aspect-[4/3] w-full -scale-x-100 object-cover" />
              {looking && <div className="scan absolute inset-0" />}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!live ? (
              <button onClick={start} className="pill h-14 bg-sea pr-2 pl-7 text-base text-midnight hover:bg-[#05c493]">
                Talk to Ngân <span className="grid size-10 place-items-center rounded-full bg-midnight text-sea"><Mic size={18} /></span>
              </button>
            ) : (
              <button onClick={end} className="pill h-14 bg-raspberry-ink px-7 text-base text-white"><PhoneOff size={18} /> End call</button>
            )}
            <button onClick={toggleCam} className="btn-ghost h-14" aria-pressed={camOn}>
              {camOn ? <CameraOff size={18} /> : <Camera size={18} />} {camOn ? "Camera off" : "Camera on"}
            </button>
            <button onClick={show} disabled={!camOn || state !== "live" || looking} className="btn-dark h-14 disabled:opacity-40">
              <ScanLine size={18} className="text-sea" /> {looking ? "Ngân is looking" : "Show my device"}
            </button>
            {!live && status?.avatar && (
              <button onClick={() => setWantAvatar((v) => !v)} className="ml-auto inline-flex items-center gap-2 text-[0.875rem] font-medium text-muted hover:text-midnight" aria-pressed={wantAvatar}>
                {wantAvatar ? <Video size={16} /> : <VideoOff size={16} />} Video avatar {wantAvatar ? "on" : "off"}
              </button>
            )}
          </div>
          {error && <p role="alert" className="text-[0.875rem] font-medium text-raspberry-ink">{error}</p>}
        </section>

        <aside className="flex flex-col gap-4">
          <section className="panel p-5" aria-label="Devices Ngân mentioned">
            <h2 className="text-[0.875rem] font-semibold">Picked for you</h2>
            {cards.length === 0 ? (
              <p className="mt-2 text-[0.8125rem] text-muted">Devices Ngân recommends show up here as she talks.</p>
            ) : (
              <div className="mt-3 grid gap-2">
                <AnimatePresence initial={false}>
                {cards.map((p) => (
                  <motion.article key={p!.id} layout initial={{ opacity: 0, x: 40, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }} className="flex items-center gap-3 rounded-2xl bg-page p-2 pr-3">
                    <ProductImage image={p!.image} name={p!.name} id={`pick-${p!.id}`} className="size-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/san-pham/${p!.id}`} className="block truncate font-semibold hover:underline">{p!.name}</Link>
                      <div className="mt-1 flex items-center gap-3"><GradeBadge grade={p!.grade} /><BatteryBar value={p!.battery} /></div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Money value={p!.price} className="text-[0.875rem] font-semibold" />
                      {p!.stock > 0 && cart.quantityOf(p!.id) < p!.stock ? (
                        <button className="text-[0.8125rem] font-semibold text-sea-ink hover:underline" onClick={() => { cart.add(p!.id, 1); toast(`Added ${p!.name} to cart`); }}>Add to cart</button>
                      ) : <span className="text-[0.8125rem] text-raspberry-ink">{p!.stock > 0 ? "All in cart" : "Sold out"}</span>}
                    </div>
                  </motion.article>
                ))}
                </AnimatePresence>
              </div>
            )}
          </section>

          <section className="panel flex h-[26rem] flex-col p-5" aria-label="Conversation">
            <h2 className="text-[0.875rem] font-semibold">Conversation</h2>
            <div ref={logRef} className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1" aria-live="polite">
              {log.length === 0 && (
                <div className="space-y-2">
                  <p className="text-[0.8125rem] text-muted">Press <strong className="text-midnight">Talk to Ngân</strong> and just speak, in Vietnamese or English. You could try:</p>
                  {PROMPTS.map((t) => <p key={t} className="rounded-2xl bg-page px-4 py-2.5 text-[0.875rem]">{t}</p>)}
                </div>
              )}
              {log.map((l, i) =>
                l.role === "seen" ? (
                  <motion.p key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="flex gap-2 rounded-2xl bg-sea/15 px-4 py-2.5 text-[0.8125rem]"><Sparkles size={14} className="mt-0.5 shrink-0 text-sea-ink" /> {l.text}</motion.p>
                ) : (
                  <motion.p key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.875rem] ${l.role === "assistant" ? "bg-page" : "ml-auto bg-midnight text-white"}`}>{l.text}</motion.p>
                ),
              )}
            </div>
          </section>
          <p className="text-[0.75rem] text-muted">Ngân is an AI. Your voice goes to our server and OpenAI; the camera stays on your device until you press Show my device. Calls end after 5 minutes.</p>
        </aside>
      </div>
    </main>
  );
}
