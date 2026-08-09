/**
 * lib/auth.js
 * -----------------------------------------------------------------------
 * Đăng nhập quản trị viên được HARD-CODE cho mục đích demo (đúng như đã
 * trao đổi: chức năng không phải trọng tâm của báo cáo nên làm nhanh để
 * tập trung thời gian cho chức năng nhận diện khuôn mặt).
 *
 * Tài khoản demo:
 *   Tên đăng nhập : admin
 *   Mật khẩu      : admin123
 *
 * Triển khai thực tế cần thay bằng xác thực phía server (bảng TaiKhoan
 * trong CSDL, mật khẩu được băm, JWT/session cookie, v.v.)
 * -----------------------------------------------------------------------
 */

const SESSION_KEY = "attendance_demo_admin_session_v1";

export const DEMO_ADMIN = {
  username: "admin",
  password: "admin123",
};

export function login(username, password) {
  const ok = username === DEMO_ADMIN.username && password === DEMO_ADMIN.password;
  if (ok && typeof window !== "undefined") {
    window.localStorage.setItem(SESSION_KEY, "1");
  }
  return ok;
}

export function logout() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SESSION_KEY);
  }
}

export function isLoggedIn() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SESSION_KEY) === "1";
}
