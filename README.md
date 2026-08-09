# FaceCheck — Demo chấm công bằng nhận diện khuôn mặt

Demo chức năng **"Nhận diện khuôn mặt phục vụ chấm công nhân viên"** trong báo cáo
chuyên đề Công nghệ phần mềm (Hoàng Huy Toàn — K22DTCN027), dựng bằng **Next.js**
để có thể chạy thử trực tiếp trên trình duyệt và deploy nhanh lên **Vercel**.

> Phạm vi bản demo bám sát đúng những gì báo cáo đã thiết kế: biểu đồ use case
> (mục 2.1), kịch bản chấm công (mục 2.2.1), thiết kế lớp (mục 2.3) và cấu trúc
> dữ liệu (mục 2.5). Không thêm chức năng ngoài phạm vi báo cáo.

---

## 1. Vì sao demo được bằng "khuôn mặt thật" chứ không cần hard-code?

Báo cáo gốc dùng Python + OpenCV + `face_recognition` (dlib) — đây là giải pháp
**server-side**, cần cài đặt máy chủ, không phù hợp để deploy nhanh lên Vercel
(nền tảng serverless, không có máy chủ Python chạy liên tục để giữ webcam/model).

Bản demo này dùng **[`@vladmandic/face-api`](https://github.com/vladmandic/face-api)**
— bản duy trì tích cực của face-api.js, chạy **hoàn toàn trong trình duyệt** bằng
TensorFlow.js. Điều này nghĩa là:

- Không cần dựng backend AI riêng, không cần GPU server.
- Mô hình AI (~6.8MB) được tải sẵn trong thư mục `public/models`, trình duyệt tự
  tải về và chạy nhận diện thật, **không phải dữ liệu giả lập**.
- Vẫn giữ đúng nguyên lý kỹ thuật mà báo cáo mô tả: phát hiện khuôn mặt → trích
  xuất vector đặc trưng → so khớp bằng khoảng cách Euclid với dữ liệu đã đăng ký
  (tương đương cách `face_recognition`/dlib hoạt động).

Phần **không phải trọng tâm** của báo cáo (đăng nhập quản trị viên) được làm
nhanh bằng tài khoản hard-code, xem mục 6.

---

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Framework | Next.js 14 (App Router) + React 18 |
| Giao diện | Tailwind CSS |
| Nhận diện khuôn mặt | `@vladmandic/face-api` (TensorFlow.js, chạy client-side) |
| Lưu trữ dữ liệu (demo) | `localStorage` của trình duyệt |
| Deploy | Vercel |

### Vì sao dùng `localStorage` thay vì MySQL như báo cáo thiết kế?

Vercel là nền tảng serverless — các hàm API không giữ được state/ổ đĩa lâu dài
giữa các lần gọi, nên cần một CSDL ngoài (Postgres, MySQL, PlanetScale...) mới
lưu được dữ liệu bền vững. Để **demo chạy được ngay lập tức** mà không cần bạn
tạo tài khoản CSDL, cấu hình biến môi trường, v.v., toàn bộ dữ liệu (`NhanVien`,
`ChamCong`) được lưu trong `localStorage` của trình duyệt — vẫn đúng cấu trúc
bảng đã thiết kế ở mục 2.5 của báo cáo, chỉ khác nơi lưu trữ.

**Lưu ý khi demo:** dữ liệu chỉ tồn tại trên trình duyệt/máy đã đăng ký, không
đồng bộ giữa các thiết bị khác nhau. Nếu demo trên nhiều máy, cần đăng ký lại
khuôn mặt trên từng máy. Mục 8 giải thích cách nâng cấp lên CSDL thật.

---

## 3. Cấu trúc thư mục

```
attendance-app/
├── public/
│   └── models/                  # Mô hình AI (tinyFaceDetector, faceLandmark68, faceRecognition)
├── src/
│   ├── app/
│   │   ├── layout.js            # Layout gốc, nạp font, Navbar
│   │   ├── page.js               # Trang chủ giới thiệu hệ thống
│   │   ├── checkin/page.js       # Chấm công bằng khuôn mặt (chức năng chính)
│   │   ├── register/page.js      # Đăng ký khuôn mặt nhân viên
│   │   ├── history/page.js       # Tra cứu lịch sử chấm công cá nhân
│   │   └── admin/
│   │       ├── login/page.js     # Đăng nhập quản trị (hard-code)
│   │       └── page.js           # Quản lý nhân viên + lịch sử chấm công
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── ScanFrame.js          # Khung ngắm quét khuôn mặt (hiệu ứng trực quan)
│   │   └── StatusBadge.js
│   └── lib/
│       ├── db.js                 # "CSDL" localStorage — bảng NhanVien, ChamCong
│       ├── attendance.js         # Quy tắc tính giờ làm / đi muộn / về sớm
│       ├── auth.js                # Đăng nhập quản trị viên (hard-code)
│       └── faceModels.js          # Nạp mô hình AI + so khớp khuôn mặt
├── tailwind.config.js
└── package.json
```

Các lớp trong thiết kế (mục 2.3) ánh xạ sang code như sau:

| Lớp trong báo cáo | Tương ứng trong code |
|---|---|
| `Employee` | object nhân viên trong `lib/db.js` (`getEmployees`, `saveEmployee`...) |
| `Attendance` | object bản ghi chấm công (`recordAttendanceScan`, `getRecordsByEmployee`) |
| `FaceRecognizer` | `lib/faceModels.js` (`detectFaceDescriptor`, `matchEmployee`) |
| `UserAccount` | `lib/auth.js` (`login`, `logout`, `isLoggedIn`) |
| `Admin` | trang `app/admin/page.js` |
| `Report` | tab "Lịch sử chấm công" + thống kê nhanh trong `app/admin/page.js` |

---

## 4. Chạy thử ở máy local

Yêu cầu: Node.js ≥ 18.

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`. Trình duyệt sẽ hỏi quyền dùng camera khi vào trang
**Chấm công** hoặc **Đăng ký khuôn mặt** — bấm **Cho phép**.

> Camera chỉ hoạt động trên `localhost` hoặc địa chỉ **HTTPS** (yêu cầu bảo mật
> của trình duyệt). Khi deploy lên Vercel, tên miền đã là HTTPS nên không cần
> cấu hình gì thêm.

---

## 5. Deploy lên Vercel

### Cách 1 — Vercel CLI (nhanh nhất)

```bash
npm install -g vercel
vercel        # deploy bản preview
vercel --prod # deploy bản chính thức
```

### Cách 2 — Import từ GitHub

1. Đẩy thư mục này lên một repository GitHub.
2. Vào [vercel.com/new](https://vercel.com/new), chọn **Import Git Repository**.
3. Vercel tự nhận diện đây là dự án Next.js — không cần cấu hình gì thêm, bấm
   **Deploy**.

Không cần biến môi trường (`.env`) nào vì demo không dùng CSDL ngoài.

---

## 6. Tài khoản demo

Đăng nhập trang quản trị tại `/admin` (sẽ tự chuyển tới `/admin/login`):

```
Tên đăng nhập: admin
Mật khẩu:      admin123
```

Tài khoản này được **hard-code trực tiếp trong `src/lib/auth.js`** vì đăng
nhập/phân quyền không phải là chức năng trọng tâm cần demo sâu — xem mục 8 để
biết cách thay bằng xác thực thật khi triển khai thực tế.

---

## 7. Kịch bản gợi ý khi demo cho giảng viên

1. **Trang chủ (`/`)** — giới thiệu nhanh quy trình và các chức năng.
2. **Đăng ký khuôn mặt (`/register`)** — nhập thông tin, bấm *"Chụp khuôn mặt"*
   để đăng ký khuôn mặt của người trình bày (hoặc một bạn tình nguyện).
3. **Chấm công (`/checkin`)** — đứng trước camera, hệ thống tự phát hiện, so
   khớp và báo **"Chấm công VÀO thành công"** kèm giờ và trạng thái (đúng giờ /
   đi muộn theo giờ hệ thống hiện tại).
4. Bấm **"Quét lại"** và quét thêm lần nữa để hệ thống ghi nhận **giờ RA**
   (minh hoạ đúng luồng vào/ra trong kịch bản use case 2.2.1).
5. Đưa một khuôn mặt **chưa đăng ký** (ảnh trên điện thoại hoặc người khác) để
   minh hoạ luồng ngoại lệ *"khuôn mặt không khớp với dữ liệu đã lưu"*.
6. **Tra cứu (`/history`)** — chọn nhân viên vừa chấm công, xem lại lịch sử.
7. **Quản trị (`/admin`, đăng nhập `admin`/`admin123`)** — xem danh sách nhân
   viên, xoá thử một hồ sơ, xem tab *"Lịch sử chấm công"* tổng hợp toàn hệ
   thống và số liệu thống kê nhanh (đi muộn hôm nay...).

Nút **"Xoá dữ liệu demo"** trong trang quản trị giúp làm sạch dữ liệu để demo
lại từ đầu cho lượt trình bày tiếp theo.

---

## 8. Giới hạn của bản demo & hướng nâng cấp lên thực tế

Bản demo được tối ưu cho **tốc độ dựng và tính trực quan khi trình bày**, không
phải bản triển khai production. Nếu phát triển tiếp theo đúng định hướng ban
đầu của báo cáo, cần:

| Hạng mục | Hiện tại (demo) | Thực tế nên làm |
|---|---|---|
| Lưu trữ dữ liệu | `localStorage` trình duyệt | CSDL MySQL/Postgres như thiết kế mục 2.5, truy cập qua API route/backend |
| Đăng nhập quản trị | Tài khoản hard-code trong code | Bảng `TaiKhoan`, mật khẩu băm (bcrypt), phiên đăng nhập server-side (JWT/cookie) |
| Nhận diện khuôn mặt | Chạy trên trình duyệt người dùng (client-side) | Có thể giữ nguyên (nhanh, riêng tư) hoặc chuyển về server nếu cần chấm công qua thiết bị chuyên dụng không có trình duyệt mạnh |
| Đồng bộ dữ liệu | Riêng theo từng trình duyệt | CSDL trung tâm để nhiều máy chấm công cùng truy cập |
| Bảo mật dữ liệu sinh trắc học | Vector đặc trưng lưu ở client | Mã hoá khi lưu trữ, tuân thủ quy định bảo vệ dữ liệu cá nhân |
| Mở rộng (đã nêu trong phần Kết luận của báo cáo) | Chưa có | Kết nối máy chấm công đa chi nhánh, ứng dụng di động, cảnh báo đi muộn qua email |

---

## 9. Bản quyền mô hình AI

Mô hình trong `public/models` lấy từ dự án mã nguồn mở
[`vladmandic/face-api`](https://github.com/vladmandic/face-api) (giấy phép MIT).
