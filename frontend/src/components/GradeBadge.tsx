import type { Grade } from "../lib/api";
import { GRADE_STYLE } from "../lib/grades";

export const GRADE_NAMES: Record<Grade, string> = { A: "Like new", B: "Light wear", C: "Visible wear", Parts: "For parts" };

export function GradeBadge({ grade, long = false }: { grade: Grade; long?: boolean }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-semibold ${GRADE_STYLE[grade]}`}>
      <span className="num">{grade === "Parts" ? "P" : grade}</span>
      {long && <span className="font-medium">· {GRADE_NAMES[grade]}</span>}
    </span>
  );
}
