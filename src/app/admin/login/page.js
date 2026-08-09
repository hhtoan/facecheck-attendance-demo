"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isLoggedIn, login } from "@/lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isLoggedIn()) router.replace("/admin");
  }, [router]);

  function handleSubmit(e) {
    e.preventDefault();
    if (login(username, password)) {
      router.replace("/admin");
    } else {
      setError("Sai tên đăng nhập hoặc mật khẩu.");
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="mb-6 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-primary text-white">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
            <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="mt-3 font-display text-xl font-bold text-ink">Đăng nhập quản trị</h1>
        <p className="mt-1 text-sm text-muted">Dành cho quản trị viên hệ thống chấm công.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl2 border border-line bg-card p-6 shadow-card">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted">Tên đăng nhập</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary"
            autoFocus
          />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-medium text-muted">Mật khẩu</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>

        {error && <p className="mt-3 rounded-lg bg-danger-dim px-3 py-2 text-xs text-danger">{error}</p>}

        <button
          type="submit"
          className="mt-5 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Đăng nhập
        </button>

        <p className="mt-4 rounded-lg bg-surface px-3 py-2 text-center font-mono text-[11px] text-muted">
          Demo: admin / admin123
        </p>
      </form>
    </div>
  );
}
