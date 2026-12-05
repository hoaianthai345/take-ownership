import type { Grade } from "../lib/api";
import { GRADE_STYLE } from "../lib/grades";

const NAMES: Record<Grade, string> = { A: "Như mới", B: "Trầy nhẹ", C: "Trầy rõ", Parts: "Linh kiện" };

export function GradeBadge({ grade, long = false }: { grade: Grade; long?: boolean }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-semibold ${GRADE_STYLE[grade]}`}>
      <span className="num">{grade === "Parts" ? "P" : grade}</span>
      {long && <span className="font-medium">· {NAMES[grade]}</span>}
    </span>
  );
}
