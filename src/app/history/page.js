"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { getEmployeeByCode, getEmployees, getRecordsByEmployee } from "@/lib/db";
import { formatDate, formatTime } from "@/lib/attendance";

export default function HistoryPage() {
  const [employees, setEmployees] = useState([]);
  const [selectedCode, setSelectedCode] = useState("");

  useEffect(() => {
    const list = getEmployees();
    setEmployees(list);
    if (list.length > 0) setSelectedCode(list[0].employeeCode);
  }, []);

  const employee = useMemo(
    () => (selectedCode ? getEmployeeByCode(selectedCode) : null),
    [selectedCode, employees]
  );
  const records = useMemo(
    () => (selectedCode ? getRecordsByEmployee(selectedCode) : []),
    [selectedCode, employees]
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Tra cứu lịch sử chấm công</h1>
        <p className="mt-1.5 text-sm text-muted">Nhân viên xem lại lịch sử giờ vào/ra theo từng ngày.</p>
      </div>

      {employees.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted">Chọn nhân viên</span>
              <select
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-primary"
              >
                {employees.map((e) => (
                  <option key={e.employeeCode} value={e.employeeCode}>
                    {e.employeeCode} — {e.fullName}
                  </option>
                ))}
              </select>
            </label>

            {employee && (
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                <div className="h-12 w-12 overflow-hidden rounded-full bg-line">
                  {employee.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={employee.photo} alt={employee.fullName} className="h-full w-full object-cover" />
                  )}
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-ink">{employee.fullName}</p>
                  <p className="text-xs text-muted">
                    {employee.department} · {employee.position}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 overflow-hidden rounded-xl2 border border-line bg-card shadow-card">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface/60 text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-medium">Ngày</th>
                  <th className="px-4 py-3 font-medium">Giờ vào</th>
                  <th className="px-4 py-3 font-medium">Giờ ra</th>
                  <th className="px-4 py-3 font-medium">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">
                      Chưa có dữ liệu chấm công cho nhân viên này.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id} className="border-b border-line last:border-0">
                      <td className="px-4 py-3 font-mono text-ink">{formatDate(r.date)}</td>
                      <td className="px-4 py-3 font-mono text-ink">{formatTime(r.checkIn)}</td>
                      <td className="px-4 py-3 font-mono text-ink">{formatTime(r.checkOut)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl2 border border-dashed border-line bg-card p-10 text-center">
      <p className="text-sm text-muted">Chưa có nhân viên nào trong hệ thống.</p>
      <Link
        href="/register"
        className="mt-3 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
      >
        Đăng ký nhân viên
      </Link>
    </div>
  );
}
