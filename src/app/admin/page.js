"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { isLoggedIn, logout } from "@/lib/auth";
import {
  deleteEmployee,
  getAttendanceRecords,
  getEmployees,
  getTodayDateKey,
  resetAllDemoData,
} from "@/lib/db";
import { STATUS, formatDate, formatTime } from "@/lib/attendance";

export default function AdminPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [authed, setAuthed] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [tab, setTab] = useState("employees");
  const [search, setSearch] = useState("");

  function refresh() {
    setEmployees(getEmployees());
    setRecords(getAttendanceRecords());
  }

  useEffect(() => {
    const ok = isLoggedIn();
    setAuthed(ok);
    setAuthChecked(true);
    if (!ok) {
      router.replace("/admin/login");
      return;
    }
    refresh();
  }, [router]);

  const todayKey = getTodayDateKey();
  const todayRecords = useMemo(() => records.filter((r) => r.date === todayKey), [records, todayKey]);
  const lateToday = useMemo(
    () =>
      todayRecords.filter(
        (r) => r.status === STATUS.LATE || r.status === STATUS.LATE_AND_EARLY
      ).length,
    [todayRecords]
  );

  const employeeMap = useMemo(() => {
    const map = new Map();
    employees.forEach((e) => map.set(e.employeeCode, e));
    return map;
  }, [employees]);

  const filteredEmployees = employees.filter((e) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      e.employeeCode.toLowerCase().includes(q) ||
      e.fullName.toLowerCase().includes(q) ||
      (e.department || "").toLowerCase().includes(q)
    );
  });

  const sortedRecords = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));

  function handleDelete(code, name) {
    if (!window.confirm(`Xoá hồ sơ nhân viên "${name}" (${code})? Lịch sử chấm công liên quan cũng sẽ bị xoá.`)) {
      return;
    }
    deleteEmployee(code);
    refresh();
  }

  function handleReset() {
    if (!window.confirm("Xoá TOÀN BỘ dữ liệu demo (nhân viên + lịch sử chấm công)? Hành động này không thể hoàn tác.")) {
      return;
    }
    resetAllDemoData();
    refresh();
  }

  function handleLogout() {
    logout();
    router.replace("/admin/login");
  }

  if (!authChecked || !authed) {
    return <div className="py-20 text-center text-sm text-muted">Đang kiểm tra đăng nhập...</div>;
  }

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Bảng điều khiển quản trị</h1>
          <p className="mt-1 text-sm text-muted">Quản lý nhân viên và theo dõi lịch sử chấm công.</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-primary/40"
        >
          Đăng xuất
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Tổng nhân viên" value={employees.length} />
        <StatCard label="Lượt chấm công hôm nay" value={todayRecords.length} />
        <StatCard label="Đi muộn hôm nay" value={lateToday} accent="warning" />
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-xl border border-line bg-card p-1">
          <TabButton active={tab === "employees"} onClick={() => setTab("employees")}>
            Nhân viên
          </TabButton>
          <TabButton active={tab === "records"} onClick={() => setTab("records")}>
            Lịch sử chấm công
          </TabButton>
        </div>

        <div className="flex gap-2">
          <Link
            href="/register"
            className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-dark"
          >
            + Thêm nhân viên
          </Link>
          <button
            onClick={handleReset}
            className="rounded-lg border border-danger/30 bg-danger-dim px-3.5 py-2 text-xs font-semibold text-danger transition hover:border-danger/50"
          >
            Xoá dữ liệu demo
          </button>
        </div>
      </div>

      {tab === "employees" ? (
        <div className="overflow-hidden rounded-xl2 border border-line bg-card shadow-card">
          <div className="border-b border-line p-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã, tên hoặc phòng ban..."
              className="w-full max-w-xs rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface/60 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Nhân viên</th>
                <th className="px-4 py-3 font-medium">Mã NV</th>
                <th className="px-4 py-3 font-medium">Phòng ban</th>
                <th className="px-4 py-3 font-medium">Chức vụ</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">
                    Không có nhân viên phù hợp.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((e) => (
                  <tr key={e.employeeCode} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 overflow-hidden rounded-full bg-line">
                          {e.photo && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={e.photo} alt={e.fullName} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <span className="font-medium text-ink">{e.fullName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-ink">{e.employeeCode}</td>
                    <td className="px-4 py-3 text-ink">{e.department}</td>
                    <td className="px-4 py-3 text-ink">{e.position}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-success-dim px-2.5 py-1 text-xs font-medium text-success">
                        {e.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(e.employeeCode, e.fullName)}
                        className="text-xs font-semibold text-danger hover:underline"
                      >
                        Xoá
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl2 border border-line bg-card shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface/60 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Ngày</th>
                <th className="px-4 py-3 font-medium">Nhân viên</th>
                <th className="px-4 py-3 font-medium">Giờ vào</th>
                <th className="px-4 py-3 font-medium">Giờ ra</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted">
                    Chưa có lượt chấm công nào được ghi nhận.
                  </td>
                </tr>
              ) : (
                sortedRecords.map((r) => {
                  const emp = employeeMap.get(r.employeeCode);
                  return (
                    <tr key={r.id} className="border-b border-line last:border-0">
                      <td className="px-4 py-3 font-mono text-ink">{formatDate(r.date)}</td>
                      <td className="px-4 py-3 text-ink">
                        {emp ? emp.fullName : r.employeeCode}
                        <span className="ml-1.5 font-mono text-xs text-muted">{r.employeeCode}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-ink">{formatTime(r.checkIn)}</td>
                      <td className="px-4 py-3 font-mono text-ink">{formatTime(r.checkOut)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const color = accent === "warning" ? "text-warning" : "text-ink";
  return (
    <div className="rounded-xl2 border border-line bg-card p-4 shadow-card">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
        active ? "bg-primary text-white" : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
