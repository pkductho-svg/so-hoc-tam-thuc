/* =====================================================================
   MÁY CHỦ MÃ KÍCH HOẠT – SỐ HỌC TÂM THỨC
   ---------------------------------------------------------------------
   Bảng mã (Google Sheet) có các cột:
     A Mã | B Quyền | C Số máy tối đa | D Máy đã kích hoạt | E Hạn dùng
     F Trạng thái | G Ghi chú | H Ngày kích hoạt đầu
   Quyền:  boso  = Bộ số cá nhân
           namcn = Năm cá nhân
           all   = cả hai phần
   Trạng thái: để trống = đang dùng; gõ "Khóa" để vô hiệu mã.
   Hạn dùng: để trống = vĩnh viễn; hoặc nhập ngày hết hạn.

   KHÓA NỘI DUNG BỘ SỐ: nội dung giải nghĩa (trừ 3 chỉ số miễn phí) được
   mã hóa trong file noi-dung.enc.json. Khóa giải mã cất trong
   Cài đặt dự án > Thuộc tính tập lệnh, tên BOSO_KEY. Máy chủ chỉ gửi khóa
   cho mã có quyền boso hoặc all. KHÔNG dán khóa vào mã nguồn trên GitHub.
   ===================================================================== */

const SO_MAY_MAC_DINH = 2;       // mỗi mã dùng được trên bao nhiêu máy
const TEN_BANG = "Mã kích hoạt";

/* ---------- 1. CHẠY MỘT LẦN ĐẦU: tạo bảng mã ---------- */
function caiDat() {
  const p = PropertiesService.getScriptProperties();
  let ss;
  const id = p.getProperty("SHEET_ID");
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create("Mã kích hoạt - Số Học Tâm Thức");
    p.setProperty("SHEET_ID", ss.getId());
  }
  let sh = ss.getSheetByName(TEN_BANG);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(TEN_BANG); }
  sh.getRange(1, 1, 1, 8).setValues([["Mã", "Quyền", "Số máy tối đa", "Máy đã kích hoạt", "Hạn dùng", "Trạng thái", "Ghi chú", "Ngày kích hoạt đầu"]])
    .setFontWeight("bold").setBackground("#1a237e").setFontColor("#ffffff");
  sh.setFrozenRows(1);
  sh.setColumnWidth(1, 170); sh.setColumnWidth(4, 260);
  Logger.log("Bảng mã của bạn: " + ss.getUrl());
}

/* ---------- 2. TẠO MÃ: chọn hàm trong danh sách rồi bấm Chạy ---------- */
function taoMa_BoSo()   { taoMa_(10, "boso",  "BS");  }
function taoMa_NamCN()  { taoMa_(10, "namcn", "NC");  }
function taoMa_CaHai()  { taoMa_(10, "all",   "VIP"); }

function taoMa_(soLuong, quyen, tienTo) {
  const sh = bang_();
  const daCo = new Set(sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => String(r[0]).toUpperCase()));
  const kt = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", rows = [];
  while (rows.length < soLuong) {
    let s = tienTo;
    for (let k = 0; k < 2; k++) { s += "-"; for (let i = 0; i < 4; i++) s += kt[Math.floor(Math.random() * kt.length)]; }
    if (!daCo.has(s)) { daCo.add(s); rows.push([s, quyen, SO_MAY_MAC_DINH, "", "", "", "", ""]); }
  }
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 8).setValues(rows);
  Logger.log("Đã tạo " + soLuong + " mã quyền " + quyen + ". Xem trong bảng: " + sh.getParent().getUrl());
}

/* ---------- 3. APP GỌI VÀO ĐÂY: ?code=...&dev=... ---------- */
function doGet(e) {
  const code = String((e.parameter.code || "")).trim().toUpperCase();
  const dev  = String((e.parameter.dev  || "")).trim();
  if (!code || !dev) return tra_({ ok: false, msg: "Thiếu mã kích hoạt." });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = bang_(), n = sh.getLastRow();
    if (n < 2) return tra_({ ok: false, msg: "Mã không hợp lệ." });
    const data = sh.getRange(2, 1, n - 1, 8).getValues();
    for (let i = 0; i < data.length; i++) {
      const r = data[i];
      if (String(r[0]).trim().toUpperCase() !== code) continue;
      const row = i + 2;
      if (String(r[5]).trim().toLowerCase().indexOf("khóa") === 0 || String(r[5]).trim().toLowerCase().indexOf("khoa") === 0)
        return tra_({ ok: false, msg: "Mã đã bị khóa. Vui lòng liên hệ người bán." });
      if (r[4] instanceof Date && new Date() > r[4])
        return tra_({ ok: false, msg: "Mã đã hết hạn sử dụng." });
      const maxMay = Number(r[2]) || SO_MAY_MAC_DINH;
      const may = String(r[3] || "").split(",").map(s => s.trim()).filter(Boolean);
      if (may.indexOf(dev) < 0) {
        if (may.length >= maxMay)
          return tra_({ ok: false, msg: "Mã đã dùng đủ " + maxMay + " thiết bị. Vui lòng liên hệ người bán." });
        may.push(dev);
        sh.getRange(row, 4).setValue(may.join(", "));
        if (!r[7]) sh.getRange(row, 8).setValue(new Date());
      }
      const perms = String(r[1] || "all").trim() || "all";
      const out = { ok: true, perms: perms };
      if (/(^|[,;\s|])(all|boso|vip|full|\*)([,;\s|]|$)/i.test(perms))
        out.k = PropertiesService.getScriptProperties().getProperty("BOSO_KEY") || "";
      return tra_(out);
    }
    return tra_({ ok: false, msg: "Mã không hợp lệ." });
  } finally {
    lock.releaseLock();
  }
}

function bang_() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (!id) throw new Error("Chưa chạy hàm caiDat.");
  return SpreadsheetApp.openById(id).getSheetByName(TEN_BANG);
}
function tra_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
