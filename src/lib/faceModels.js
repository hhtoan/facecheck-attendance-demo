/**
 * lib/faceModels.js
 * -----------------------------------------------------------------------
 * Wrapper quanh @vladmandic/face-api (bản duy trì tích cực của
 * face-api.js — thư viện nhận diện khuôn mặt chạy hoàn toàn trên trình
 * duyệt bằng TensorFlow.js, không cần máy chủ AI riêng).
 *
 * Đây chính là câu trả lời cho việc "làm nhanh chức năng chấm công
 * khuôn mặt để demo": mô hình AI được tải thẳng vào trình duyệt (từ
 * thư mục public/models) và toàn bộ việc phát hiện + trích xuất đặc
 * trưng khuôn mặt chạy client-side, không cần dựng backend Python như
 * mô tả gốc trong báo cáo (OpenCV + face_recognition).
 *
 * QUAN TRỌNG: face-api.js/TensorFlow.js dùng các API chỉ có trong trình
 * duyệt (window, navigator, WebGL...). Vì vậy module này luôn được
 * import ĐỘNG (dynamic import) bên trong useEffect/hàm xử lý sự kiện,
 * không bao giờ import tĩnh ở đầu file — để tránh lỗi khi Next.js
 * render phía server.
 * -----------------------------------------------------------------------
 */

const MODEL_URL = "/models";

let modelsPromise = null;

/**
 * Nạp (một lần duy nhất, dùng chung cho toàn bộ ứng dụng) 3 mô hình cần
 * thiết cho luồng chấm công:
 *  - tinyFaceDetector   : phát hiện vị trí khuôn mặt trong khung hình
 *  - faceLandmark68Net  : xác định 68 điểm mốc để canh chỉnh khuôn mặt
 *  - faceRecognitionNet : trích xuất vector đặc trưng 128 chiều
 */
export async function loadFaceModels() {
  if (modelsPromise) return modelsPromise;

  modelsPromise = (async () => {
    const faceapi = await import("@vladmandic/face-api");
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]);
    return faceapi;
  })();

  try {
    return await modelsPromise;
  } catch (err) {
    // Cho phép thử lại nếu lần nạp đầu tiên thất bại (vd. mất mạng)
    modelsPromise = null;
    throw err;
  }
}

/**
 * Phát hiện một khuôn mặt trong <video>/<img> và trả về vector đặc
 * trưng (128 số) cùng thông tin vị trí khuôn mặt (để vẽ khung).
 * Trả về null nếu không phát hiện được khuôn mặt nào.
 */
export async function detectFaceDescriptor(mediaElement) {
  const faceapi = await loadFaceModels();
  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize: 320,
    scoreThreshold: 0.5,
  });
  const result = await faceapi
    .detectSingleFace(mediaElement, options)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!result) return null;

  return {
    descriptor: Array.from(result.descriptor),
    box: result.detection.box,
    score: result.detection.score,
  };
}

/**
 * So khớp một vector đặc trưng với danh sách nhân viên đã đăng ký,
 * dùng khoảng cách Euclid — cùng phương pháp mà face_recognition (dlib)
 * mô tả trong báo cáo sử dụng để so sánh khuôn mặt.
 *
 * threshold ~0.5 là ngưỡng thường dùng của face-api.js: khoảng cách
 * càng nhỏ càng giống nhau.
 */
export function matchEmployee(descriptor, employees, threshold = 0.5) {
  let best = null;
  let bestDistance = Infinity;

  for (const emp of employees) {
    if (!Array.isArray(emp.faceDescriptor) || emp.faceDescriptor.length !== descriptor.length) {
      continue;
    }
    const distance = euclideanDistance(descriptor, emp.faceDescriptor);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = emp;
    }
  }

  if (best && bestDistance < threshold) {
    return { employee: best, distance: bestDistance };
  }
  return null;
}

function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}
