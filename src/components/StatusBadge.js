import { STATUS } from "@/lib/attendance";

const STYLES = {
  [STATUS.ON_TIME]: "bg-success-dim text-success",
  [STATUS.LATE]: "bg-warning-dim text-warning",
  [STATUS.EARLY_LEAVE]: "bg-warning-dim text-warning",
  [STATUS.LATE_AND_EARLY]: "bg-danger-dim text-danger",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || "bg-line text-muted";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium font-mono ${style}`}
    >
      {status || "—"}
    </span>
  );
}
