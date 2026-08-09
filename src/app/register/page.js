"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ScanFrame from "@/components/ScanFrame";
import { loadFaceModels, detectFaceDescriptor } from "@/lib/faceModels";
import { generateNextEmployeeCode, getEmployeeByCode, saveEmployee } from "@/lib/db";

const THUMB_WIDTH = 220;
const THUMB_HEIGHT = 165;

const emptyForm = {
  employeeCode: "",
  fullName: "",
  birthDate: "",
  gender: "Nam",
  department: "",
  position: "",
};

export default function RegisterPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [modelsReady, setModelsReady] = useState(false);
  const [modelError, setModelError] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);

  const [capturing, setCapturing] = useState(false);
  const [captureError, setCaptureError] = useState(null);
  const [capturedFace, setCapturedFace] = useState(null); // { descriptor, photo }

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState(null);
  const [submitted, setSubmitted] = useState(null); // saved employee

  useEffect(() => {
    let cancelled = false;

    loadFaceModels()
      .then(() => !cancelled && setModelsReady(true))
      .catch((err) => !cancelled && setModelError(err?.message || "Không thể tải mô hình AI."));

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
          err?.name === "NotAllowedError"
            ? "Trình duyệt chưa được cấp quyền dùng camera."
            : "Không thể truy cập camera trên thiết bị này."
        );
      }
    })();

    setForm((f) => ({ ...f, employeeCode: generateNextEmployeeCode() }));

    return () => {
      cancelled = true;
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function handleCapture() {
    if (!videoRef.current) return;
    setCapturing(true);
    setCaptureError(null);
    try {
      const detection = await detectFaceDescriptor(videoRef.current);
      if (!detection) {
        setCaptureError("Không phát hiện khuôn mặt. Hãy nhìn thẳng vào camera và thử lại.");
        return;
      }

      const canvas = canvasRef.current;
      canvas.width = THUMB_WIDTH;
      canvas.height = THUMB_HEIGHT;
      const ctx = canvas.getContext("2d");
      // Lật ảnh theo chiều ngang để khớp với video hiển thị (selfie view)
      ctx.translate(THUMB_WIDTH, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0, THUMB_WIDTH, THUMB_HEIGHT);
      const photo = canvas.toDataURL("image/jpeg", 0.85);

      setCapturedFace({ descriptor: detection.descriptor, photo });
    } catch (err) {
      console.error(err);
      setCaptureError("Có lỗi khi xử lý khuôn mặt. Vui lòng thử lại.");
    } finally {
      setCapturing(false);
    }
  }

  function handleRetake() {
    setCapturedFace(null);
    setCaptureError(null);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);

    const code = form.employeeCode.trim();
    if (!code) return setFormError("Vui lòng nhập mã nhân viên.");
    if (!form.fullName.trim()) return setFormError("Vui lòng nhập họ tên nhân viên.");
    if (!capturedFace) return setFormError("Vui lòng chụp khuôn mặt trước khi lưu.");

    const existing = getEmployeeByCode(code);
    if (existing) return setFormError(`Mã nhân viên "${code}" đã tồn tại. Vui lòng dùng mã khác.`);

    const employee = {
      employeeCode: code,
      fullName: form.fullName.trim(),
      birthDate: form.birthDate || null,
      gender: form.gender,
      department: form.department.trim() || "Chưa phân bổ",
      position: form.position.trim() || "Nhân viên",
      status: "Đang làm việc",
      photo: capturedFace.photo,
      faceDescriptor: capturedFace.descriptor,
      createdAt: new Date().toISOString(),
    };

    saveEmployee(employee);
    setSubmitted(employee);
  }

  function handleRegisterAnother() {
    setSubmitted(null);
    setCapturedFace(null);
    setCaptureError(null);
    setFormError(null);
    setForm({ ...emptyForm, employeeCode: generateNextEmployeeCode() });
  }

  const busy = !modelsReady || !cameraReady;

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg rounded-xl2 border border-line bg-card p-8 text-center shadow-card">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success-dim text-success">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
            <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-ink">Đăng ký thành công</h1>
        <p className="mt-1.5 text-sm text-muted">
          Đã lưu hồ sơ khuôn mặt cho <span className="font-semibold text-ink">{submitted.fullName}</span>{" "}
          (<span className="font-mono">{submitted.employeeCode}</span>).
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/checkin"
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            Thử chấm công ngay
          </Link>
          <button
            onClick={handleRegisterAnother}
            className="rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-primary/40"
          >
            Đăng ký nhân viên khác
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-7">
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Đăng ký khuôn mặt nhân viên</h1>
        <p className="mt-1.5 text-sm text-muted">
          Nhập thông tin và chụp khuôn mặt để tạo hồ sơ nhận diện lần đầu cho nhân viên.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <div>
          <ScanFrame state={cameraError || modelError ? "error" : capturedFace ? "success" : "scanning"}>
            {!capturedFace ? (
              <video ref={videoRef} autoPlay muted playsInline className="h-full w-full scale-x-[-1] object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={capturedFace.photo} alt="Ảnh khuôn mặt đã chụp" className="h-full w-full object-cover" />
            )}
            {(busy || cameraError || modelError) && !capturedFace && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/70 px-6 text-center">
                <p className="text-sm text-white/90">
                  {cameraError || modelError || "Đang tải mô hình nhận diện khuôn mặt..."}
                </p>
              </div>
            )}
          </ScanFrame>
          <canvas ref={canvasRef} className="hidden" />

          <div className="mt-4 flex items-center gap-3">
            {!capturedFace ? (
              <button
                type="button"
                onClick={handleCapture}
                disabled={busy || capturing}
                className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-40"
              >
                {capturing ? "Đang xử lý..." : "Chụp khuôn mặt"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRetake}
                className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-primary/40"
              >
                Chụp lại
              </button>
            )}
          </div>
          {captureError && <p className="mt-2 text-xs text-danger">{captureError}</p>}
          {capturedFace && !captureError && (
            <p className="mt-2 text-xs text-success">Đã ghi nhận đặc trưng khuôn mặt. Có thể tiếp tục điền thông tin.</p>
          )}
        </div>

        <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
          <div className="space-y-4">
            <Field label="Mã nhân viên">
              <input
                name="employeeCode"
                value={form.employeeCode}
                onChange={handleChange}
                className="input font-mono"
                placeholder="NV001"
              />
            </Field>
            <Field label="Họ tên">
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className="input"
                placeholder="Nguyễn Văn A"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ngày sinh">
                <input type="date" name="birthDate" value={form.birthDate} onChange={handleChange} className="input" />
              </Field>
              <Field label="Giới tính">
                <select name="gender" value={form.gender} onChange={handleChange} className="input">
                  <option>Nam</option>
                  <option>Nữ</option>
                  <option>Khác</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phòng ban">
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="input"
                  placeholder="Kỹ thuật"
                />
              </Field>
              <Field label="Chức vụ">
                <input
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  className="input"
                  placeholder="Nhân viên"
                />
              </Field>
            </div>
          </div>

          {formError && (
            <p className="mt-4 rounded-lg bg-danger-dim px-3 py-2 text-xs text-danger">{formError}</p>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
          >
            Lưu hồ sơ nhân viên
          </button>
        </div>
      </form>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 0.65rem;
          border: 1px solid #e2e6ef;
          background: #fff;
          padding: 0.55rem 0.75rem;
          font-size: 0.875rem;
          color: #0b1220;
          outline: none;
          transition: border-color 0.15s ease;
        }
        .input:focus {
          border-color: #233cb0;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}
