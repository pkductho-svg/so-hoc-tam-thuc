// Dán link máy chủ cấp mã (Apps Script, kết thúc bằng /exec) vào giữa hai dấu nháy.
// Để trống "" nếu chưa muốn bắt nhập mã kích hoạt (khi đó mở được cả 2 phần).
window.LIC_URL = "https://script.google.com/macros/s/AKfycbzMudzn_CzDJzrQ1yrYjPaj-hAC8NWhEqp5NZuw2J9FrQRcx0lNL7MkbXvQiDq3tdbP/exec";

// ===== PHÂN QUYỀN THEO PHẦN =====
// Tên phần:  "boso" = Bộ số cá nhân   |   "namcn" = Năm cá nhân   |   "all" = cả hai
// Cách 1 (khuyên dùng): máy chủ trả về thêm  perms: "boso" / "namcn" / "all"  khi mã hợp lệ.
// Cách 2: đặt tiền tố cho mã khi tạo, ví dụ  BS-XXXX-XXXX  chỉ mở Bộ số.
window.PERM_PREFIX = {
  "BS-":  ["boso"],
  "NC-":  ["namcn"],
  "VIP-": ["all"]
};
// Mã cũ (máy chủ không trả perms, mã không có tiền tố) được mở phần nào:
window.DEFAULT_PERMS = ["namcn"];
