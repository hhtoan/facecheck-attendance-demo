/**
 * lib/db.js
 * -----------------------------------------------------------------------
 * "Cơ sở dữ liệu" nhẹ cho bản demo — lưu toàn bộ dữ liệu trong
 * localStorage của trình duyệt, tương ứng với các bảng NhanVien và
 * ChamCong đã thiết kế trong báo cáo (mục 2.5).
 *
 * Đây KHÔNG phải là giải pháp lưu trữ cho môi trường production — mục
 * đích là giúp demo chạy được ngay trên Vercel mà không cần cấu hình
 * máy chủ CSDL (MySQL) riêng. Xem README để biết cách thay thế bằng
 * một API + CSDL thật khi triển khai thực tế.
 * -----------------------------------------------------------------------
 */

const EMPLOYEES_KEY = "attendance_demo_employees_v1";
const RECORDS_KEY = "attendance_demo_records_v1";

const isBrowser = () => typeof window !== "undefined";

function readJSON(key, fallback) {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.error(`Không thể đọc dữ liệu "${key}":`, err);
    return fallback;
  }
}

function writeJSON(key, value) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Không thể ghi dữ liệu "${key}":`, err);
  }
}

/* ------------------------------- NhanVien ------------------------------ */

export function getEmployees() {
  return readJSON(EMPLOYEES_KEY, []);
}

export function getEmployeeByCode(code) {
  return getEmployees().find((e) => e.employeeCode === code) || null;
}

export function generateNextEmployeeCode() {
  const employees = getEmployees();
  const numbers = employees
    .map((e) => {
      const m = /^NV(\d+)$/.exec(e.employeeCode || "");
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `NV${String(next).padStart(3, "0")}`;
}

export function saveEmployee(employee) {
  const employees = getEmployees();
  const idx = employees.findIndex((e) => e.employeeCode === employee.employeeCode);
  if (idx >= 0) {
    employees[idx] = { ...employees[idx], ...employee };
  } else {
    employees.push(employee);
  }
  writeJSON(EMPLOYEES_KEY, employees);
  return employee;
}

export function updateEmployee(code, patch) {
  const employees = getEmployees();
  const idx = employees.findIndex((e) => e.employeeCode === code);
  if (idx < 0) return null;
  employees[idx] = { ...employees[idx], ...patch };
  writeJSON(EMPLOYEES_KEY, employees);
  return employees[idx];
}

export function deleteEmployee(code) {
  const employees = getEmployees().filter((e) => e.employeeCode !== code);
  writeJSON(EMPLOYEES_KEY, employees);
  // Xoá luôn lịch sử chấm công liên quan để dữ liệu demo gọn gàng
  const records = getAttendanceRecords().filter((r) => r.employeeCode !== code);
  writeJSON(RECORDS_KEY, records);
}

/* ------------------------------ ChamCong -------------------------------- */

export function getAttendanceRecords() {
  return readJSON(RECORDS_KEY, []);
}

export function getRecordsByEmployee(code) {
  return getAttendanceRecords()
    .filter((r) => r.employeeCode === code)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getTodayDateKey(d = new Date()) {
  return todayKey(d);
}

export function getTodayRecord(code, now = new Date()) {
  const date = todayKey(now);
  return (
    getAttendanceRecords().find((r) => r.employeeCode === code && r.date === date) || null
  );
}

/**
 * Ghi nhận một lượt quét khuôn mặt thành công tại máy chấm công.
 * - Nếu hôm nay chưa có bản ghi -> đây là lượt CHẤM CÔNG VÀO.
 * - Nếu đã có giờ vào nhưng chưa có giờ ra -> đây là lượt CHẤM CÔNG RA.
 * - Nếu đã đủ vào/ra -> coi như quét lại (cập nhật giờ ra mới nhất).
 */
export function recordAttendanceScan(code, { computeCheckInStatus, computeCheckOutStatus }, now = new Date()) {
  const date = todayKey(now);
  const records = getAttendanceRecords();
  const idx = records.findIndex((r) => r.employeeCode === code && r.date === date);

  if (idx < 0) {
    const record = {
      id: `${code}_${date}`,
      employeeCode: code,
      date,
      checkIn: now.toISOString(),
      checkOut: null,
      status: computeCheckInStatus(now),
    };
    records.push(record);
    writeJSON(RECORDS_KEY, records);
    return { type: "checkin", record };
  }

  const existing = records[idx];
  if (!existing.checkOut) {
    const updated = {
      ...existing,
      checkOut: now.toISOString(),
      status: computeCheckOutStatus(now, existing.status),
    };
    records[idx] = updated;
    writeJSON(RECORDS_KEY, records);
    return { type: "checkout", record: updated };
  }

  // Đã chấm đủ vào/ra trong ngày -> cập nhật lại giờ ra (quét lại)
  const updated = {
    ...existing,
    checkOut: now.toISOString(),
    status: computeCheckOutStatus(now, existing.status),
  };
  records[idx] = updated;
  writeJSON(RECORDS_KEY, records);
  return { type: "rescan", record: updated };
}

/* -------------------------------- Reset --------------------------------- */

export function resetAllDemoData() {
  writeJSON(EMPLOYEES_KEY, []);
  writeJSON(RECORDS_KEY, []);
}
