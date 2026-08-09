"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ScanFrame from "@/components/ScanFrame";
import StatusBadge from "@/components/StatusBadge";
import { loadFaceModels, detectFaceDescriptor, matchEmployee } from "@/lib/faceModels";
import { getEmployees, recordAttendanceScan } from "@/lib/db";
import {
  computeCheckInStatus,
  computeCheckOutStatus,
  formatTime,
  formatWorkHours,
} from "@/lib/attendance";

const COOLDOWN_MS = 3500;
const NO_MATCH_COOLDOWN_MS = 2200;
const TICK_MS = 650;
const MATCH_THRESHOLD = 0.5;

export default function CheckinPage() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const processingRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const intervalRef = useRef(null);

  const [modelsReady, setModelsReady] = useState(false);
  const [modelError, setModelError] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [scanState, setScanState] = useState("idle"); // idle | scanning | success | error
  const [message, setMessage] = useState("Đang khởi động camera...");
  const [result, setResult] = useState(null);
  const [employeeCount, setEmployeeCount] = useState(null);

  useEffect(() => {
    let cancelled = false;

    loadFaceModels()
      .then(() => {
        if (!cancelled) setModelsReady(true);
      })
      .catch((err) => {
        if (!cancelled) setModelError(err?.message || "Không thể tải mô hình AI.");
      });

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraReady(true);
      } catch (err) {
        setCameraError(
          err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError"
            ? "Trình duyệt chưa được cấp quyền dùng camera. Hãy cho phép truy cập camera rồi tải lại trang."
            : "Không thể truy cập camera trên thiết bị này."
        );
      }
    })();

    setEmployeeCount(getEmployees().length);

    return () => {
      cancelled = true;
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const showTransient = useCallback((state, msg, res, holdMs) => {
    setScanState(state);
    setMessage(msg);
    setResult(res || null);
    cooldownUntilRef.current = Date.now() + holdMs;
    if (res?.employee) setEmployeeCount(getEmployees().length);
  }, []);

  const tick = useCallback(async () => {
    if (!videoRef.current || processingRef.current) return;
    if (Date.now() < cooldownUntilRef.current) return;
    if (videoRef.current.readyState < 2) return;

    processingRef.current = true;
    try {
      const detection = await detectFaceDescriptor(videoRef.current);

      if (!detection) {
        setScanState("scanning");
        setMessage("Đưa khuôn mặt vào giữa khung hình...");
        processingRef.current = false;
        return;
      }

      const employees = getEmployees();
      setEmployeeCount(employees.length);
      if (employees.length === 0) {
        showTransient(
          "error",
          "Chưa có nhân viên nào đăng ký khuôn mặt trong hệ thống.",
          null,
          NO_MATCH_COOLDOWN_MS
        );
        processingRef.current = false;
        return;
      }

      const match = matchEmployee(detection.descriptor, employees, MATCH_THRESHOLD);
      if (!match) {
        showTransient(
          "error",
          "Không khớp với dữ liệu đã đăng ký. Vui lòng thử lại hoặc đăng ký khuôn mặt.",
          null,
          NO_MATCH_COOLDOWN_MS
        );
        processingRef.current = false;
        return;
      }

      const { type, record } = recordAttendanceScan(match.employee.employeeCode, {
        computeCheckInStatus,
        computeCheckOutStatus,
      });

      const label =
        type === "checkout" ? "Chấm công RA thành công" : "Chấm công VÀO thành công";

      showTransient("success", label, { type, employee: match.employee, record }, COOLDOWN_MS);
    } catch (err) {
      console.error("Lỗi khi nhận diện khuôn mặt:", err);
    } finally {
      processingRef.current = false;
    }
  }, [showTransient]);

  useEffect(() => {
    if (!modelsReady || !cameraReady) return;
    setScanState("scanning");
    setMessage("Đưa khuôn mặt vào giữa khung hình...");
    intervalRef.current = setInterval(tick, TICK_MS);
    return () => clearInterval(intervalRef.current);
  }, [modelsReady, cameraReady, tick]);

  function handleRescan() {
    cooldownUntilRef.current = 0;
    setResult(null);
    setScanState("scanning");
    setMessage("Đưa khuôn mặt vào giữa khung hình...");
  }

  const busy = !modelsReady || !cameraReady;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Chấm công bằng khuôn mặt</h1>
        <p className="mt-1.5 text-sm text-muted">
          Giờ làm việc chuẩn: <span className="font-mono font-medium text-ink">{formatWorkHours()}</span>
          {" · "}Đưa khuôn mặt vào giữa khung hình, hệ thống sẽ tự động nhận diện.
        </p>
      </div>

      {employeeCount === 0 && (
        <div className="mb-6 rounded-xl border border-warning/30 bg-warning-dim px-4 py-3 text-sm text-warning">
          Hệ thống chưa có nhân viên nào đăng ký khuôn mặt.{" "}
          <Link href="/register" className="font-semibold underline underline-offset-2">
            Đăng ký ngay
          </Link>{" "}
          để có dữ liệu demo.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <div>
          <ScanFrame state={cameraError || modelError ? "error" : scanState}>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full scale-x-[-1] object-cover"
            />
            {(busy || cameraError || modelError) && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/70 px-6 text-center">
                <p className="text-sm text-white/90">
                  {cameraError || modelError || "Đang tải mô hình nhận diện khuôn mặt..."}
                </p>
              </div>
            )}
          </ScanFrame>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted">{!cameraError && !modelError ? message : "Vui lòng kiểm tra lại quyền camera."}</p>
            <button
              onClick={handleRescan}
              disabled={busy}
              className="shrink-0 rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-primary/40 disabled:opacity-40"
            >
              Quét lại
            </button>
          </div>
        </div>

        <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
          {!result && (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-accent-dim text-accent">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4 20c1.6-4 4.6-6 8-6s6.4 2 8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <p className="mt-3 text-sm font-medium text-ink">Chờ nhận diện khuôn mặt</p>
              <p className="mt-1 max-w-[220px] text-xs text-muted">
                Kết quả chấm công sẽ hiển thị tại đây ngay khi hệ thống nhận diện thành công.
              </p>
            </div>
          )}

          {result && (
            <div>
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-full bg-line">
                  {result.employee.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={result.employee.photo} alt={result.employee.fullName} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div>
                  <p className="font-display text-base font-semibold text-ink">{result.employee.fullName}</p>
                  <p className="font-mono text-xs text-muted">
                    {result.employee.employeeCode} · {result.employee.department || "—"}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Loại chấm công</span>
                  <span className="font-semibold text-ink">
                    {result.type === "checkout" ? "Giờ ra" : "Giờ vào"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Giờ vào</span>
                  <span className="font-mono text-ink">{formatTime(result.record.checkIn)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Giờ ra</span>
                  <span className="font-mono text-ink">{formatTime(result.record.checkOut)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Trạng thái</span>
                  <StatusBadge status={result.record.status} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
