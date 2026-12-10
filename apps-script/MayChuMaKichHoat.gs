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
/* ========== CHẾ ĐỘ NỘI DUNG TRẢ PHÍ ==========
   "mayChu": nội dung nằm trong file NoiDung.gs của dự án này; máy chủ chỉ gửi
             đúng phần của người đã gắn mã. Không gửi chìa khóa về máy khách.
   "app":    cách cũ (dự phòng): gửi chìa khóa BOSO_KEY để app tự mở file
             noi-dung.enc.json. Muốn quay về cách cũ: đổi thành "app", khôi phục
             file noi-dung.enc.json từ bản lưu "truoc-may-chu" trên GitHub, rồi Deploy. */
const CHE_DO_NOI_DUNG = "mayChu";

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
      if (CHE_DO_NOI_DUNG !== "app") out.md = "mayChu";
      else if (/(^|[,;\s|])(all|boso|vip|full|\*)([,;\s|]|$)/i.test(perms))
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
  if (d.loai === "noiDung") {  // chỉ đọc, không cần khóa hàng đợi
    if (!maHopLe_(code, dev)) return tra_({ ok: false, msg: "Máy này chưa kích hoạt mã hợp lệ." });
    return tra_(noiDung_(d, code, vaiTro_(code)));
  }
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

/* ---------- 7. NỘI DUNG TRẢ PHÍ TRẢ TỪ MÁY CHỦ ----------
   Nội dung nằm trong file NoiDung.gs của dự án này (KHÔNG có trên GitHub).
   Máy chủ tự tính bộ số từ họ tên + ngày sinh, kiểm tra mã đúng người,
   rồi chỉ gửi về đúng các đoạn luận giải của bộ số đó.
   Phần tính số dưới đây được chép tự động từ app (index.html), không sửa tay. */
const BSMC_ = (() => {
 function isMasterNumber(num){return num===11||num===22||num===33}
 function reduceNumber(num,keepMaster){if(keepMaster===undefined)keepMaster=true;while(num>9){if(keepMaster&&isMasterNumber(num))return num;let sum=0,temp=num;while(temp>0){sum+=temp%10;temp=Math.floor(temp/10)}num=sum}return num}
 function removeVietnameseTones(str){str=str.toUpperCase();
  str=str.replace(/[ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴ]/g,"A").replace(/[ÈÉẸẺẼÊỀẾỆỂỄ]/g,"E").replace(/[ÌÍỊỈĨ]/g,"I").replace(/[ÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠ]/g,"O").replace(/[ÙÚỤỦŨƯỪỨỰỬỮ]/g,"U").replace(/[ỲÝYỶỸ]/g,"Y").replace(/Đ/g,"D");return str}
 const M={A:1,J:1,S:1,B:2,K:2,T:2,C:3,L:3,U:3,D:4,M:4,V:4,E:5,N:5,W:5,F:6,O:6,X:6,G:7,P:7,Y:7,H:8,Q:8,Z:8,I:9,R:9};
 function analyzeWord(word){const vowels=[],consonants=[],bv=["A","E","I","O","U"];
  for(let i=0;i<word.length;i++){const c=word[i];if(bv.includes(c))vowels.push(c);else if(c==="Y"){let o=false;for(let j=0;j<word.length;j++)if(bv.includes(word[j])){o=true;break}if(!o)vowels.push(c);else consonants.push(c)}else if(M[c])consonants.push(c)}
  return{vowels,consonants}}
 const KMN=[13,14,16,19];
 // Trả về số Bài Học (13/14/16/19) nếu tổng thô đi qua nó trước khi rút gọn
 function quaBaiHoc(raw){let n=raw;while(n>9){if(KMN.includes(n))return n;if(isMasterNumber(n))return 0;let s=0;while(n>0){s+=n%10;n=Math.floor(n/10)}n=s}return 0}
 function calc(fullName,dayRaw,monthRaw,yearRaw){
  const dBasic=reduceNumber(dayRaw,false),mBasic=reduceNumber(monthRaw,false),yBasic=reduceNumber(yearRaw,false);
  const ddRaw=reduceNumber(dayRaw,true)+reduceNumber(monthRaw,true)+reduceNumber(yearRaw,true);
  const duongDoi=reduceNumber(ddRaw,true);
  const words=removeVietnameseTones(fullName).trim().split(/\s+/);
  const wv=[],vw=[],cs=[],first=[],present={},counts={};let maxCount=0;
  words.forEach(word=>{if(word.length>0&&M[word[0]])first.push(M[word[0]]);
   const a=analyzeWord(word);let s=0;
   for(const ch of word){const n=M[ch];if(n){s+=n;present[n]=true;counts[n]=(counts[n]||0)+1;if(counts[n]>maxCount)maxCount=counts[n]}}
   wv.push(reduceNumber(s,true));a.vowels.forEach(v=>vw.push(M[v]));a.consonants.forEach(c=>cs.push(M[c]))});
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const suMenh=reduceNumber(sum(wv),true);
  const lkDDSM=Math.abs(reduceNumber(duongDoi,false)-reduceNumber(suMenh,false));
  const truongThanh=reduceNumber(duongDoi+suMenh,true);
  const linhHon=reduceNumber(sum(vw),true),nhanCach=reduceNumber(sum(cs),true);
  const lkLHNC=Math.abs(reduceNumber(linhHon,false)-reduceNumber(nhanCach,false));
  const canBang=reduceNumber(sum(first),false);
  const ten=words[words.length-1]||"";let ts=0;for(const ch of ten)ts+=M[ch]||0;
  const tuDuyLyTri=reduceNumber(reduceNumber(ts,true)+dBasic,true);
  const tdRaw=reduceNumber(dayRaw,true)+reduceNumber(monthRaw,true),thaiDo=reduceNumber(tdRaw,true);
  const theHe=reduceNumber(yearRaw,true);
  const thieu=[];for(let i=1;i<=9;i++)if(!present[i])thieu.push(i);
  const damMe=[];if(maxCount>1)for(const k in counts)if(counts[k]===maxCount)damMe.push(+k);
  const hn=Utilities.formatDate(new Date(),"Asia/Ho_Chi_Minh","yyyy-M-d").split("-").map(Number),cy=hn[0],cm=hn[1],cd=hn[2];
  const namCN=reduceNumber(dBasic+mBasic+reduceNumber(cy,false),false),thangCN=reduceNumber(namCN+cm,false),ngayCN=reduceNumber(thangCN+cd,false);
  const c1=reduceNumber(dBasic+mBasic,true),c2=reduceNumber(dBasic+yBasic,true),c3=reduceNumber(c1+c2,true),c4=reduceNumber(mBasic+yBasic,true);
  const t1=36-reduceNumber(duongDoi,false);
  const tt1=Math.abs(dBasic-mBasic),tt2=Math.abs(dBasic-yBasic),tt3=Math.abs(tt1-tt2),tt4=Math.abs(mBasic-yBasic);
  // Bài Học (Nợ Nghiệp)
  const kd={};
  const ddK=quaBaiHoc(ddRaw);if(ddK)kd.duongDoi=ddK;
  const smK=quaBaiHoc(sum(wv));if(smK)kd.suMenh=smK;
  const lhK=quaBaiHoc(sum(vw));if(lhK)kd.linhHon=lhK;
  const ncK=quaBaiHoc(sum(cs));if(ncK)kd.nhanCach=ncK;
  const tdK=quaBaiHoc(tdRaw);if(tdK)kd.thaiDo=tdK;
  if(KMN.includes(dayRaw))kd.ngaySinh=dayRaw;
  if(truongThanh===7){const t=duongDoi+suMenh;if([16,25,34,43].includes(t))kd.truongThanh=16;else if(KMN.includes(t))kd.truongThanh=t}
  else{const t=quaBaiHoc(duongDoi+suMenh);if(t)kd.truongThanh=t}
  return{duongDoi,suMenh,lkDDSM,truongThanh,linhHon,nhanCach,lkLHNC,canBang,tuDuyLyTri,thaiDo,theHe,ngaySinh:reduceNumber(dayRaw,true),
   tiemThuc:9-thieu.length,damMe,thieu,namCN,thangCN,ngayCN,chang:[c1,c2,c3,c4],thachThuc:[tt1,tt2,tt3,tt4],kd,
   tuoi:[t1,t1+9,t1+18,t1+27],ngayTra:`${cd}/${cm}/${cy}`,day:dayRaw};
 }
 return { calc: calc, reduceNumber: reduceNumber };
})();
function hsKeyMC_(ten, d, m, y) {
  const t = String(ten).replace(/Đ/g, "D").replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase()
    .replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim();
  const p = n => String(n).padStart(2, "0");
  return t + "|" + p(d) + "/" + p(m) + "/" + y;
}
function catNoiDung_(R) {
  const ND = NOI_DUNG_TRA_PHI, red = n => BSMC_.reduceNumber(Math.abs(n), false), out = {};
  const ds = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === "number");
  const them = (k, vals) => {
    if (!ND[k]) return;
    out[k] = out[k] || {};
    vals.forEach(v => { [v, red(v)].forEach(x => { const s = String(x); if (ND[k][s]) out[k][s] = ND[k][s]; }); });
  };
  Object.keys(ND).forEach(k => { if (k !== "_luan" && R[k] !== undefined) them(k, ds(R[k])); });
  them("baiHoc", Object.keys(R.kd).map(k => R.kd[k]));
  const L = ND._luan || {}, lo = {};
  const nguon = { dd: "duongDoi", les: "duongDoi", sm: "suMenh", tt: "truongThanh", lh: "linhHon", nc: "nhanCach", td: "thaiDo", nha: "lkDDSM", ngoai: "lkLHNC", thieuMT: "thieu", thieuCT: "thieu" };
  const tatCa = [];
  Object.keys(R).forEach(k => { if (["kd", "tuoi", "ngayTra", "day"].indexOf(k) < 0) ds(R[k]).forEach(x => tatCa.push(x)); });
  Object.keys(R.kd).forEach(k => tatCa.push(R.kd[k]));
  Object.keys(L).forEach(dk => {
    const vals = dk === "kw" ? tatCa : nguon[dk] ? ds(R[nguon[dk]]) : [];
    lo[dk] = {};
    vals.forEach(v => { [v, red(v)].forEach(x => { const s = String(x); if (L[dk][s] !== undefined) lo[dk][s] = L[dk][s]; }); });
  });
  out._luan = lo;
  return out;
}
function noiDung_(d, code, v) {
  if (CHE_DO_NOI_DUNG !== "mayChu") return { ok: false, msg: "Máy chủ đang ở chế độ nội dung trong app." };
  if (typeof NOI_DUNG_TRA_PHI === "undefined") return { ok: false, msg: "Máy chủ chưa có file nội dung (NoiDung.gs)." };
  const r = dongMa_(code);
  if (!r) return { ok: false, msg: "Mã không hợp lệ." };
  const row = bang_().getRange(r, 1, 1, 10).getValues()[0];
  if (!/(^|[,;\s|])(all|boso|vip|full|\*)([,;\s|]|$)/i.test(String(row[1] || "all"))) return { ok: false, msg: "Mã chưa bao gồm phần Bộ số cá nhân." };
  const ten = String(d.ten || "").slice(0, 120), ng = Number(d.d), th = Number(d.m), nam = Number(d.y);
  if (!ten.trim() || !(ng >= 1 && ng <= 31) || !(th >= 1 && th <= 12) || !(nam >= 1900 && nam <= 2100)) return { ok: false, msg: "Họ tên hoặc ngày sinh chưa hợp lệ." };
  const gan = String(row[9] || "").trim(), hs = hsKeyMC_(ten, ng, th, nam);
  if (!v && gan !== "*") {
    if (!gan) return { ok: false, msg: "Mã chưa được xác nhận cho người dùng nào." };
    if (gan !== hs) return { ok: false, khac: true, hs: gan, msg: "Mã kích hoạt này dành riêng cho người khác." };
  }
  return { ok: true, nd: catNoiDung_(BSMC_.calc(ten, ng, th, nam)) };
}
