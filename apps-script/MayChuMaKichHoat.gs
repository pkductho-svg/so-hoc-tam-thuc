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
   Cột I "Người phụ trách": mã của Mod phụ trách khách này (Mod tự gán trong app).
   Cột J "Dành cho": mã của khách chỉ mở nội dung cho MỘT người (họ tên + ngày sinh).
     App tự điền ở lần tra cứu đầu tiên, sau khi khách xác nhận.
     Xóa ô này để khách gắn lại người khác; gõ * để mã dùng cho mọi người.
     Mã của Admin/Mod (trang "Phân quyền") luôn dùng cho mọi người.

   PHÂN QUYỀN (trang tính "Phân quyền", tự tạo lần đầu):
     A Mã kích hoạt | B Vai trò (admin / mod) | C Tên hiển thị | D SĐT hiển thị | E Ghi chú
   - Admin: bạn tự thêm dòng vào trang tính này (mã của chính bạn, vai trò admin).
     Admin được thêm / xóa Mod trong app và tạo link xem sách online cho khách.
   - Mod: được đổi tên và số điện thoại hiển thị trên sách, gán khách của mình.
     Sách của khách do Mod phụ trách sẽ hiện số điện thoại của Mod đó.

   KHÓA NỘI DUNG BỘ SỐ: nội dung giải nghĩa (trừ 3 chỉ số miễn phí) được
   mã hóa trong file noi-dung.enc.json. Khóa giải mã cất trong
   Cài đặt dự án > Thuộc tính tập lệnh, tên BOSO_KEY. Máy chủ chỉ gửi khóa
   cho mã có quyền boso hoặc all. KHÔNG dán khóa vào mã nguồn trên GitHub.
   ===================================================================== */

/* ========== THÔNG TIN NGÂN HÀNG CHO MÃ QR ĐẶT IN SÁCH ==========
   Điền vào đây rồi Deploy → Manage deployments → bút chì → New version → Deploy.
   ma: mã ngân hàng theo VietQR, ví dụ VCB, TCB, MB, ACB, BIDV, ICB (VietinBank), VBA (Agribank)...
   Để trống stk thì app vẫn nhận đơn nhưng chưa hiện mã QR. */
const NGAN_HANG = {
  ma: "",      // mã ngân hàng, ví dụ "VCB"
  tenNH: "",   // tên hiển thị, ví dụ "Vietcombank"
  stk: "",     // số tài khoản
  chuTk: ""    // tên chủ tài khoản, viết hoa không dấu, ví dụ "NGUYEN VAN A"
};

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
  if (e.parameter.xem) return tra_(xemSach_(String(e.parameter.xem)));
  const code = String((e.parameter.code || "")).trim().toUpperCase();
  const dev  = String((e.parameter.dev  || "")).trim();
  if (!code || !dev) return tra_({ ok: false, msg: "Thiếu mã kích hoạt." });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = bang_(), n = sh.getLastRow();
    if (n < 2) return tra_({ ok: false, msg: "Mã không hợp lệ." });
    const data = sh.getRange(2, 1, n - 1, Math.max(10, Math.min(sh.getLastColumn(), 10))).getValues();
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
      const hs = String(r[9] || "").trim();
      if (hs === "*" || vaiTro_(code)) out.tu = true; else out.hs = hs;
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

/* ---------- 4. ĐƠN ĐẶT IN SÁCH VÀ LỊCH SỬ TRA CỨU (app gửi lên bằng POST) ----------
   Tự tạo thêm 2 trang tính trong cùng file: "Đơn in sách" và "Lịch sử tra cứu".
   Chỉ nhận dữ liệu từ máy đã kích hoạt mã hợp lệ. */
function doPost(e) {
  let d = {};
  try { d = JSON.parse((e.postData && e.postData.contents) || "{}"); } catch (err) { return tra_({ ok: false, msg: "Dữ liệu không hợp lệ." }); }
  const code = String(d.code || "").trim().toUpperCase(), dev = String(d.dev || "").trim();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!maHopLe_(code, dev)) return tra_({ ok: false, msg: "Máy này chưa kích hoạt mã hợp lệ." });
    if (d.loai === "datIn") {
      if (!d.nguoiNhan || !d.sdt || !d.diaChi) return tra_({ ok: false, msg: "Vui lòng điền đủ người nhận, số điện thoại và địa chỉ." });
      const ma = "IN" + Utilities.getUuid().replace(/-/g, "").slice(0, 6).toUpperCase();
      trang_("Đơn in sách", ["Thời gian", "Mã đơn", "Mã kích hoạt", "Người được luận giải", "Ngày sinh", "Người nhận", "SĐT", "Địa chỉ", "Số lượng", "Ghi chú", "Trạng thái"])
        .appendRow([new Date(), ma, code, sach_(d.ten), sach_(d.ns), sach_(d.nguoiNhan), sach_(d.sdt), sach_(d.diaChi), Number(d.soLuong) || 1, sach_(d.ghiChu), "Chờ xác nhận"]);
      return tra_({ ok: true, ma: ma, nh: (NGAN_HANG.ma && NGAN_HANG.stk) ? NGAN_HANG : null });
    }
    if (d.loai === "lichSu") {
      trang_("Lịch sử tra cứu", ["Thời gian", "Mã kích hoạt", "Phần", "Họ tên", "Ngày sinh", "Thiết bị"])
        .appendRow([new Date(), code, sach_(d.phan), sach_(d.ten), sach_(d.ns), dev.slice(0, 12)]);
      return tra_({ ok: true });
    }
    const kq = xuLyVaiTro_(d, code);
    if (kq) return tra_(kq);
    return tra_({ ok: false, msg: "Yêu cầu không hợp lệ." });
  } finally {
    lock.releaseLock();
  }
}
function maHopLe_(code, dev) {
  if (!code || !dev) return false;
  const sh = bang_(), n = sh.getLastRow();
  if (n < 2) return false;
  const data = sh.getRange(2, 1, n - 1, 6).getValues();
  for (let i = 0; i < data.length; i++) {
    const r = data[i];
    if (String(r[0]).trim().toUpperCase() !== code) continue;
    if (/^kh[oó]a/i.test(String(r[5]).trim())) return false;
    if (r[4] instanceof Date && new Date() > r[4]) return false;
    return String(r[3] || "").split(",").map(s => s.trim()).indexOf(dev) >= 0;
  }
  return false;
}
function trang_(ten, cot) {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SHEET_ID"));
  let sh = ss.getSheetByName(ten);
  if (!sh) { sh = ss.insertSheet(ten); sh.appendRow(cot); sh.setFrozenRows(1); sh.getRange(1, 1, 1, cot.length).setFontWeight("bold"); }
  return sh;
}
function sach_(v) {  // chặn chèn công thức và giới hạn độ dài
  let s = String(v == null ? "" : v).slice(0, 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

/* ---------- 5. PHÂN QUYỀN ADMIN / MOD ---------- */
const COT_PQ = ["Mã kích hoạt", "Vai trò", "Tên hiển thị", "SĐT hiển thị", "Ghi chú"];
function vaiTro_(code) {
  const sh = trang_("Phân quyền", COT_PQ), n = sh.getLastRow();
  if (n < 2) return null;
  const data = sh.getRange(2, 1, n - 1, 4).getValues();
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][0]).trim().toUpperCase() !== code) continue;
    const vt = String(data[i][1]).trim().toLowerCase();
    if (vt !== "admin" && vt !== "mod") return null;
    return { vt: vt, ten: String(data[i][2] || ""), sdt: String(data[i][3] || ""), row: i + 2 };
  }
  return null;
}
function dongMa_(code) {  // dòng của mã trong bảng "Mã kích hoạt"
  const sh = bang_(), n = sh.getLastRow();
  if (n < 2) return 0;
  const col = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < col.length; i++) if (String(col[i][0]).trim().toUpperCase() === code) return i + 2;
  return 0;
}
function cotPhuTrach_() {
  const sh = bang_();
  if (!sh.getRange(1, 9).getValue()) sh.getRange(1, 9).setValue("Người phụ trách").setFontWeight("bold").setBackground("#1a237e").setFontColor("#ffffff");
  return sh;
}
function xuLyVaiTro_(d, code) {
  const v = vaiTro_(code), loai = d.loai;
  if (loai === "ganHoSo") {
    const r = dongMa_(code);
    if (!r) return { ok: false, msg: "Mã không hợp lệ." };
    const sh = bang_(), cur = String(sh.getRange(r, 10).getValue() || "").trim();
    if (v || cur === "*") return { ok: true, tu: true };
    if (cur) return { ok: true, hs: cur };
    const hs = String(d.hs || "").trim().toUpperCase();
    if (!/^[A-Z ]{2,80}\|\d{2}\/\d{2}\/\d{4}$/.test(hs)) return { ok: false, msg: "Họ tên hoặc ngày sinh chưa hợp lệ." };
    if (!sh.getRange(1, 10).getValue()) sh.getRange(1, 10).setValue("Dành cho").setFontWeight("bold").setBackground("#1a237e").setFontColor("#ffffff");
    sh.getRange(r, 10).setNumberFormat("@").setValue(hs);
    return { ok: true, hs: hs };
  }
  if (loai === "thongTin") {
    const out = { ok: true, vaiTro: v ? v.vt : "", ten: v ? v.ten : "", sdt: v ? v.sdt : "" };
    if (!v) {
      const r = dongMa_(code);
      const pt = r ? String(bang_().getRange(r, 9).getValue() || "").trim().toUpperCase() : "";
      const m = pt ? vaiTro_(pt) : null;
      if (m && m.sdt) out.lienHe = { ten: m.ten, sdt: m.sdt };
    }
    return out;
  }
  if (["doiSdt", "ganKhach", "boGan", "dsKhach", "dsMod", "luuMod", "xoaMod", "chiaSe"].indexOf(loai) < 0) return null;
  if (!v) return { ok: false, msg: "Bạn chưa có quyền Admin hoặc Mod." };
  const pq = trang_("Phân quyền", COT_PQ);
  if (loai === "doiSdt") {
    pq.getRange(v.row, 3, 1, 2).setValues([[sach_(d.ten), sach_(d.sdt)]]);
    return { ok: true };
  }
  if (loai === "ganKhach" || loai === "boGan") {
    const ma = String(d.ma || "").trim().toUpperCase(), r = dongMa_(ma);
    if (!r) return { ok: false, msg: "Không tìm thấy mã " + ma + "." };
    const sh = cotPhuTrach_(), cu = String(sh.getRange(r, 9).getValue() || "").trim().toUpperCase();
    if (cu && cu !== code && v.vt !== "admin") return { ok: false, msg: "Mã này đã có người khác phụ trách." };
    sh.getRange(r, 9).setValue(loai === "ganKhach" ? code : "");
    return { ok: true };
  }
  if (loai === "dsKhach") {
    const sh = cotPhuTrach_(), n = sh.getLastRow(), ds = [];
    if (n >= 2) sh.getRange(2, 1, n - 1, 9).getValues().forEach(r => {
      if (String(r[8]).trim().toUpperCase() === code) ds.push({ ma: String(r[0]), ghiChu: String(r[6] || ""), trangThai: String(r[5] || "") });
    });
    return { ok: true, ds: ds.slice(0, 300) };
  }
  if (v.vt !== "admin") return { ok: false, msg: "Chỉ Admin mới làm được việc này." };
  if (loai === "dsMod") {
    const n = pq.getLastRow(), ds = [];
    if (n >= 2) pq.getRange(2, 1, n - 1, 4).getValues().forEach(r => {
      if (r[0]) ds.push({ ma: String(r[0]), vaiTro: String(r[1]).trim().toLowerCase(), ten: String(r[2] || ""), sdt: String(r[3] || "") });
    });
    return { ok: true, ds: ds };
  }
  if (loai === "luuMod") {
    const ma = String(d.ma || "").trim().toUpperCase();
    if (!dongMa_(ma)) return { ok: false, msg: "Mã " + ma + " chưa có trong bảng mã kích hoạt." };
    const m = vaiTro_(ma);
    if (m && m.vt === "admin") return { ok: false, msg: "Mã này đang là Admin." };
    if (m) pq.getRange(m.row, 3, 1, 2).setValues([[sach_(d.ten), sach_(d.sdt)]]);
    else pq.appendRow([ma, "mod", sach_(d.ten), sach_(d.sdt), "Thêm bởi " + code + " " + Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy")]);
    return { ok: true };
  }
  if (loai === "xoaMod") {
    const m = vaiTro_(String(d.ma || "").trim().toUpperCase());
    if (!m || m.vt !== "mod") return { ok: false, msg: "Không tìm thấy Mod này." };
    pq.deleteRow(m.row);
    return { ok: true };
  }
  if (loai === "chiaSe") return chiaSe_(d, code);
  return null;
}

/* ---------- 6. LINK XEM SÁCH ONLINE (chỉ Admin tạo) ----------
   Trang tính "Sách chia sẻ": gõ "Khóa" ở cột Trạng thái để tắt một link. */
const COT_CS = ["Thời gian", "Mã link", "Người tạo", "Tên khách", "Ngày sinh", "Kiểu xem", "Màu sách", "Trạng thái"];
function chiaSe_(d, code) {
  const data = String(d.data || "");
  if (!data || data.length > 4000000 || !/^[A-Za-z0-9+/=]+$/.test(data)) return { ok: false, msg: "Dữ liệu sách không hợp lệ." };
  const id = Utilities.getUuid().replace(/-/g, "").slice(0, 14);
  const che = d.che === "cuon" ? "cuon" : "lat";
  trang_("Sách chia sẻ", COT_CS).appendRow([new Date(), id, code, sach_(d.ten), sach_(d.ns), che === "lat" ? "Lật trang" : "Cuộn", d.mau === "co" ? "Cổ điển" : "Hatha tím", ""]);
  const parts = [id, d.z ? "z" : ""];
  for (let i = 0; i < data.length; i += 45000) parts.push("~" + data.slice(i, i + 45000));
  const kho = trang_("Dữ liệu sách chia sẻ", ["Mã link", "Nén", "Dữ liệu"]);
  const r = kho.getLastRow() + 1;
  kho.getRange(r, 1, 1, parts.length).setNumberFormat("@").setValues([parts]);
  return { ok: true, id: id };
}
function xemSach_(id) {
  id = id.replace(/[^a-f0-9]/gi, "");
  if (!id) return { ok: false, msg: "Link không hợp lệ." };
  const meta = trang_("Sách chia sẻ", COT_CS), n = meta.getLastRow();
  let info = null;
  if (n >= 2) meta.getRange(2, 1, n - 1, 8).getValues().forEach(r => { if (String(r[1]) === id) info = r; });
  if (!info) return { ok: false, msg: "Không tìm thấy sách." };
  if (/^kh[oó]a/i.test(String(info[7]).trim())) return { ok: false, msg: "Link này đã được tắt." };
  const kho = trang_("Dữ liệu sách chia sẻ", ["Mã link", "Nén", "Dữ liệu"]);
  const f = kho.getRange("A:A").createTextFinder(id).matchEntireCell(true).findNext();
  if (!f) return { ok: false, msg: "Không tìm thấy sách." };
  const row = kho.getRange(f.getRow(), 1, 1, kho.getLastColumn()).getValues()[0];
  const data = row.slice(2).filter(String).map(x => String(x).replace(/^~/, "")).join("");
  return { ok: true, ten: String(info[3]), che: String(info[5]) === "Cuộn" ? "cuon" : "lat", z: row[1] === "z", data: data };
}
