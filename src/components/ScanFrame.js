"use client";

const STATE_COLORS = {
  idle: "#94A3B8", // slate - chờ camera
  scanning: "#00C2B2", // accent teal - đang quét
  success: "#1FAE6B", // success green - nhận diện thành công
  error: "#DB4245", // danger red - không nhận diện được
};

/**
 * Khung ngắm kiểu máy quét sinh trắc học: 4 góc bo + vạch quét chạy dọc
 * khi đang xử lý. Đây là điểm nhấn hình ảnh xuyên suốt ứng dụng, thể
 * hiện trực quan việc "đang chấm công bằng khuôn mặt".
 */
export default function ScanFrame({ state = "idle", children }) {
  const color = STATE_COLORS[state] || STATE_COLORS.idle;
  const isScanning = state === "scanning";

  return (
    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-xl2 bg-ink">
      {children}

      {/* Vạch quét */}
      {isScanning && (
        <div className="pointer-events-none absolute inset-x-6 top-6 bottom-6 overflow-hidden">
          <div
            className="h-1/3 w-full animate-scan"
            style={{
              background: `linear-gradient(to bottom, transparent, ${color}66 45%, ${color} 50%, ${color}66 55%, transparent)`,
            }}
          />
        </div>
      )}

      {/* 4 góc khung ngắm */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full transition-colors duration-300"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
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
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {/* Vòng nhấn khi thành công */}
      {state === "success" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-24 w-24 rounded-full border-2 border-success animate-pulseRing" />
        </div>
      )}
    </div>
  );
}
