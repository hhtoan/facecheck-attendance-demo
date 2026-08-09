/**
 * lib/attendance.js
 * -----------------------------------------------------------------------
 * Quy tắc tính trạng thái chấm công — tương ứng trường TrangThai trong
 * bảng ChamCong ("Đúng giờ, đi muộn, về sớm") ở mục 2.5.2 của báo cáo.
 *
 * Giờ làm việc có thể chỉnh lại cho phù hợp khi demo.
 * -----------------------------------------------------------------------
 */

export const WORK_START_HOUR = 8; // 08:00
export const WORK_START_MINUTE = 0;
export const WORK_END_HOUR = 17; // 17:30
export const WORK_END_MINUTE = 30;
export const LATE_GRACE_MINUTES = 15; // Sau 08:15 tính là đi muộn
export const EARLY_LEAVE_GRACE_MINUTES = 15; // Trước 17:15 tính là về sớm

export const STATUS = {
  ON_TIME: "Đúng giờ",
  LATE: "Đi muộn",
  EARLY_LEAVE: "Về sớm",
  LATE_AND_EARLY: "Đi muộn & về sớm",
};

function minutesSinceMidnight(date) {
  return date.getHours() * 60 + date.getMinutes();
}

export function computeCheckInStatus(now) {
  const start = WORK_START_HOUR * 60 + WORK_START_MINUTE + LATE_GRACE_MINUTES;
  return minutesSinceMidnight(now) > start ? STATUS.LATE : STATUS.ON_TIME;
}

export function computeCheckOutStatus(now, currentStatus) {
  const end = WORK_END_HOUR * 60 + WORK_END_MINUTE - EARLY_LEAVE_GRACE_MINUTES;
  const isEarly = minutesSinceMidnight(now) < end;
  const wasLate = currentStatus === STATUS.LATE || currentStatus === STATUS.LATE_AND_EARLY;

  if (isEarly && wasLate) return STATUS.LATE_AND_EARLY;
  if (isEarly) return STATUS.EARLY_LEAVE;
  if (wasLate) return STATUS.LATE;
  return STATUS.ON_TIME;
}

export function formatWorkHours() {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(WORK_START_HOUR)}:${pad(WORK_START_MINUTE)} - ${pad(WORK_END_HOUR)}:${pad(
    WORK_END_MINUTE
  )}`;
}

export function formatTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

export function formatDate(dateKey) {
  if (!dateKey) return "—";
  const [y, m, d] = dateKey.split("-");
  return `${d}/${m}/${y}`;
}
