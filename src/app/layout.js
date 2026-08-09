import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "FaceCheck — Demo chấm công bằng khuôn mặt",
  description:
    "Demo chức năng nhận diện khuôn mặt phục vụ chấm công nhân viên — Báo cáo chuyên đề Công nghệ phần mềm",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans text-ink antialiased">
        <Navbar />
        <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-5 py-10 text-center text-xs text-muted">
          Đồ án demo — Báo cáo chuyên đề Công nghệ phần mềm · Hoàng Huy Toàn · K22DTCN027
        </footer>
      </body>
    </html>
  );
}
