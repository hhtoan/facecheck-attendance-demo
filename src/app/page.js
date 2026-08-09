import Link from "next/link";

const STEPS = [
  {
    title: "Đứng trước camera",
    desc: "Nhân viên đứng trước camera tại điểm chấm công, khuôn mặt nằm trong khung ngắm.",
  },
  {
    title: "Phát hiện khuôn mặt",
    desc: "Hệ thống dùng mô hình AI (TinyFaceDetector) để xác định vị trí khuôn mặt trong khung hình theo thời gian thực.",
  },
  {
    title: "Trích xuất & đối chiếu",
    desc: "Khuôn mặt được mã hoá thành vector đặc trưng và so khớp với dữ liệu đã đăng ký bằng khoảng cách Euclid.",
  },
  {
    title: "Ghi nhận kết quả",
    desc: "Nếu trùng khớp, hệ thống xác định danh tính, ghi giờ vào/ra và lưu trạng thái chấm công.",
  },
];

const FEATURES = [
  {
    href: "/checkin",
    tag: "Nhân viên",
    title: "Chấm công bằng khuôn mặt",
    desc: "Quét khuôn mặt qua camera để chấm công vào / ra tự động.",
    accent: true,
  },
  {
    href: "/register",
    tag: "Nhân viên",
    title: "Đăng ký khuôn mặt",
    desc: "Đăng ký hồ sơ nhân viên mới kèm dữ liệu khuôn mặt lần đầu.",
  },
  {
    href: "/history",
    tag: "Nhân viên",
    title: "Tra cứu lịch sử chấm công",
    desc: "Xem lại lịch sử giờ vào/ra và trạng thái theo từng ngày.",
  },
  {
    href: "/admin",
    tag: "Quản trị viên",
    title: "Quản lý & báo cáo",
    desc: "Quản lý hồ sơ nhân viên, xem lịch sử chấm công toàn công ty.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="grid items-center gap-10 pt-4 md:grid-cols-2 md:gap-14">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-dim px-3 py-1 text-xs font-semibold text-accent">
            Demo chức năng · Đồ án Công nghệ phần mềm
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.1] text-ink sm:text-5xl">
            Chấm công bằng
            <br />
            <span className="text-primary">nhận diện khuôn mặt</span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
            Hệ thống ghi nhận camera, phát hiện khuôn mặt và đối chiếu với dữ liệu
            đã đăng ký để tự động xác định danh tính và giờ vào/ra của nhân viên —
            thay thế chấm công bằng thẻ hoặc vân tay.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/checkin"
              className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-primary-dark"
            >
              Bắt đầu chấm công
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-line bg-card px-5 py-3 text-sm font-semibold text-ink transition hover:border-primary/40"
            >
              Đăng ký khuôn mặt mới
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl2 bg-ink shadow-card">
            <div className="absolute inset-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-24 w-24 opacity-70">
                <circle cx="50" cy="38" r="18" fill="none" stroke="#4C63D6" strokeWidth="2.4" />
                <path
                  d="M20 90c4-18 16-28 30-28s26 10 30 28"
                  fill="none"
                  stroke="#4C63D6"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {[
                "M 8 20 L 8 8 L 20 8",
                "M 80 8 L 92 8 L 92 20",
                "M 92 80 L 92 92 L 80 92",
                "M 20 92 L 8 92 L 8 80",
              ].map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#00C2B2"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            Mọi bước xử lý AI chạy trực tiếp trên trình duyệt — không cần máy chủ AI riêng.
          </p>
        </div>
      </section>

      {/* Quy trình */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-ink">Quy trình chấm công</h2>
        <p className="mt-1.5 text-sm text-muted">
          Theo đúng biểu đồ trình tự đã thiết kế: Nhân viên → Camera → Hệ thống nhận diện → Cơ sở dữ liệu.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <div key={step.title} className="rounded-xl2 border border-line bg-card p-5 shadow-card">
              <span className="font-mono text-xs font-semibold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-display text-[15px] font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tính năng demo */}
      <section>
        <h2 className="font-display text-2xl font-semibold text-ink">Các chức năng trong bản demo</h2>
        <p className="mt-1.5 text-sm text-muted">
          Bám sát biểu đồ use case của báo cáo — chỉ triển khai các nghiệp vụ liên quan trực tiếp
          đến chấm công bằng khuôn mặt.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className={`group rounded-xl2 border p-5 shadow-card transition hover:-translate-y-0.5 ${
                f.accent ? "border-primary/30 bg-primary/[0.04]" : "border-line bg-card"
              }`}
            >
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-accent">
                {f.tag}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Mở
                <svg viewBox="0 0 20 20" className="h-4 w-4 transition group-hover:translate-x-0.5" fill="none">
                  <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
