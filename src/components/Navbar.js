"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/checkin", label: "Chấm công" },
  { href: "/register", label: "Đăng ký khuôn mặt" },
  { href: "/history", label: "Tra cứu" },
  { href: "/admin", label: "Quản trị" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 font-display font-semibold text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm text-white">
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
              <path
                d="M4 8V6a2 2 0 0 1 2-2h2M18 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M6 20H4a2 2 0 0 1-2-2v-2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="11" r="3" stroke="currentColor" strokeWidth="2" />
              <path d="M7 17c1.2-2 3-3 5-3s3.8 1 5 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="leading-tight">
            FaceCheck<span className="text-primary">.</span>
          </span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1 text-sm">
          {LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 font-medium transition-colors ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
