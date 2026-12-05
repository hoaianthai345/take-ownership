import type { Status } from "../lib/api";
import { STATUS_DOT, STATUS_LABEL } from "../lib/grades";

export function StatusDot({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[0.875rem] ${status === "Cancelled" ? "text-muted line-through" : ""}`}>
      <span className={`size-2 rounded-full ${STATUS_DOT[status]}`} />
      {STATUS_LABEL[status]}
    </span>
  );
}
