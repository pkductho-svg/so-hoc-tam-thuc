// =====================================================================
//  CẤU HÌNH APP – chỉ cần sửa file này
// =====================================================================

// ----- 1. THƯƠNG HIỆU -----
window.APP = {
  ten:     "Số Học Tâm Thức",                          // tên hiện trên đầu app và tab trình duyệt
  slogan:  "Hatha Insight · Hiểu mình – hiểu người",   // dòng chữ nhỏ dưới tên
  sdt:     "0931547687",                               // số ở khung "ĐẶT LỊCH LUẬN GIẢI" (ghi false để ẩn khung)
  zalo:    "0931547687",                               // số Zalo cho nút tròn góc phải (ghi false để ẩn nút)
  loiCamOn: "Cảm ơn bạn đã tin tưởng, để luận giải tốt nhất hãy liên hệ tôi nhé ❤️",
  // Tài khoản nhận tiền in sách (hiện mã QR chuyển khoản, KHÔNG ghi sẵn số tiền).
  // ma: mã ngân hàng theo VietQR, ví dụ "VCB", "MB", "TCB", "ACB", "VPB"…; để trống "" thì không hiện mã QR.
  nganHang: { ma: "", tenNH: "", stk: "", chuTk: "" }
};

// ----- 2. MÁY CHỦ MÃ KÍCH HOẠT -----
// Dán link Ứng dụng web của Apps Script (kết thúc bằng /exec).
// Để trống "" thì không cần mã, ai cũng xem được cả 2 phần.
window.LIC_URL = "https://script.google.com/macros/s/AKfycbzMudzn_CzDJzrQ1yrYjPaj-hAC8NWhEqp5NZuw2J9FrQRcx0lNL7MkbXvQiDq3tdbP/exec";

// ----- 3. PHÂN QUYỀN (dùng khi máy chủ không trả về cột Quyền) -----
// "boso" = Bộ số cá nhân | "namcn" = Năm cá nhân | "all" = cả hai
window.PERM_PREFIX = { "BS-": ["boso"], "NC-": ["namcn"], "VIP-": ["all"] };
window.DEFAULT_PERMS = ["namcn"];
