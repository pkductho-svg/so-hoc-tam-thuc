/* =====================================================================
   KHO DỮ LIỆU GIẢI NGHĨA BỘ SỐ  (du-lieu-bo-so.js)
   ---------------------------------------------------------------------
   Cách điền: tìm đúng chỉ số trong "yNghia", điền nội dung vào giữa hai
   dấu nháy của con số tương ứng. Ô nào để trống "" thì app tự dùng nghĩa
   chung của con số (mục "soChung") như hiện nay.
   - Xuống dòng trong nội dung: dùng \n
   - Mỗi khi sửa file này nhớ tăng phiên bản trong sw.js để điện thoại
     tải bản mới.
   ===================================================================== */
window.BOSO_DATA = {
  phienBan: 1,

  /* Giới thiệu ngắn mỗi chỉ số là gì (hiện trên đầu phần luận giải). */
  chiSo: {
    duongDoi: { ten: "Đường Đời", moTa: "" },
    suMenh: { ten: "Sứ Mệnh", moTa: "" },
    lkDDSM: { ten: "Liên kết Đường Đời – Sứ Mệnh", moTa: "" },
    truongThanh: { ten: "Trưởng Thành", moTa: "" },
    linhHon: { ten: "Linh Hồn", moTa: "" },
    nhanCach: { ten: "Nhân Cách", moTa: "" },
    lkLHNC: { ten: "Liên kết Linh Hồn – Nhân Cách", moTa: "" },
    canBang: { ten: "Cân Bằng", moTa: "" },
    tuDuyLyTri: { ten: "Tư Duy Lý Trí", moTa: "" },
    ngaySinh: { ten: "Ngày Sinh", moTa: "" },
    tiemThuc: { ten: "Sức Mạnh Tiềm Thức", moTa: "" },
    damMe: { ten: "Đam Mê", moTa: "" },
    thieu: { ten: "Số Thiếu", moTa: "" },
    namCN: { ten: "Năm Cá Nhân", moTa: "" },
    thangCN: { ten: "Tháng Cá Nhân", moTa: "" },
    ngayCN: { ten: "Ngày Cá Nhân", moTa: "" },
    chang: { ten: "Chặng (Đỉnh cao)", moTa: "" },
    thachThuc: { ten: "Thách Thức", moTa: "" },
  },

  /* Giải nghĩa riêng: yNghia[chỉ số][con số] */
  yNghia: {
    // ---- Đường Đời ----
    duongDoi: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Sứ Mệnh ----
    suMenh: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Liên kết Đường Đời – Sứ Mệnh ----
    lkDDSM: {
      "0": "",
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
    },
    // ---- Trưởng Thành ----
    truongThanh: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
      "13/4": "",
      "14/5": "",
      "16/7": "",
      "19/1": "",
    },
    // ---- Linh Hồn ----
    linhHon: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Nhân Cách ----
    nhanCach: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Liên kết Linh Hồn – Nhân Cách ----
    lkLHNC: {
      "0": "",
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
    },
    // ---- Cân Bằng ----
    canBang: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Tư Duy Lý Trí ----
    tuDuyLyTri: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Ngày Sinh ----
    ngaySinh: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
      "13/4": "",
      "14/5": "",
      "16/7": "",
      "19/1": "",
    },
    // ---- Sức Mạnh Tiềm Thức ----
    tiemThuc: {
      "0": "",
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
    },
    // ---- Đam Mê ----
    damMe: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
    },
    // ---- Số Thiếu ----
    thieu: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
    },
    // ---- Năm Cá Nhân ----
    namCN: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
    },
    // ---- Tháng Cá Nhân ----
    thangCN: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
    },
    // ---- Ngày Cá Nhân ----
    ngayCN: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
    },
    // ---- Chặng (Đỉnh cao) ----
    chang: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
      "9": "",
      "11": "",
      "22": "",
      "33": "",
    },
    // ---- Thách Thức ----
    thachThuc: {
      "0": "",
      "1": "",
      "2": "",
      "3": "",
      "4": "",
      "5": "",
      "6": "",
      "7": "",
      "8": "",
    },
  },

  /* Nghĩa chung của từng con số (dùng khi ô riêng còn trống). */
  soChung: {
    "1": "Tiên phong, độc lập, quyết đoán và mang phẩm chất của một nhà lãnh đạo dẫn đường.",
    "2": "Hòa bình, thấu hiểu, giàu lòng trắc ẩn, kết nối và sở hữu trực giác cực kỳ nhạy bén.",
    "3": "Sáng tạo, giao tiếp hoạt ngôn, tràn đầy năng lượng tích cực và khả năng truyền cảm hứng.",
    "4": "Kỷ luật, vững chãi, thực tế, làm việc theo quy trình bài bản và là nền móng đáng tin cậy.",
    "5": "Tự do, phiêu lưu, đam mê đổi mới, thích ứng linh hoạt và có khả năng tạo đột phá lớn.",
    "6": "Yêu thương vô điều kiện, hướng về gia đình, có tâm thế phụng sự và chữa lành tâm hồn.",
    "7": "Trí tuệ sâu sắc, đam mê triết học, thích chiêm nghiệm và sở hữu chiều sâu tâm linh lớn.",
    "8": "Điều hành xuất sắc, có duyên với tài chính, đại diện cho quyền lực thực tế và quy luật nhân quả.",
    "9": "Nhân đạo, mang lý tưởng bao dung cao cả, giàu lòng vị tha và đại diện cho sự hoàn thành viên mãn.",
    "11": "Con số Master: Trực giác tâm linh nhạy bén, người truyền tải thông điệp vũ trụ và đánh thức tiềm năng.",
    "22": "Con số Master: Nhà kiến tạo vĩ đại, sở hữu năng lực hiện thực hóa những ước mơ siêu thực thành đời thực.",
    "33": "Con số Master: Bậc thầy chữa lành, dẫn dắt thế giới bằng tình yêu thương và đại từ bi tâm.",
    "13/4": "Chỉ số Nợ nghiệp 13/4: Bài học về sự kiên trì, vượt qua lười biếng và rèn luyện ý chí nhất quán.",
    "14/5": "Chỉ số Nợ nghiệp 14/5: Bài học về việc kiểm soát cảm xúc, ham muốn, tránh sa đà vào sự quá độ.",
    "16/7": "Chỉ số Nợ nghiệp 16/7: Bài học rũ bỏ cái tôi ngạo mạn, thức tỉnh tâm thức qua các biến động cuộc sống.",
    "19/1": "Chỉ số Nợ nghiệp 19/1: Bài học về việc học cách tự lập hoàn toàn, tránh độc đoán và áp đặt người khác."
  },

  /* =====================================================================
     NGUYÊN TẮC LIÊN KẾT CÁC SỐ (sẽ bổ sung khi có nguyên tắc)
     Mỗi quy tắc: { ten, dieuKien: function(S){...true/false}, noiDung }
     S chứa toàn bộ chỉ số đã tính, ví dụ:
       S.duongDoi, S.suMenh, S.linhHon, S.nhanCach, S.truongThanh,
       S.canBang, S.tuDuyLyTri, S.ngaySinh, S.lkDDSM, S.lkLHNC,
       S.tiemThuc, S.namCN, S.thangCN, S.ngayCN   (số, giữ 11/22/33)
       S.damMe, S.thieu          (mảng số, ví dụ [3,5])
       S.chang, S.thachThuc      (mảng 4 chặng)
       S.goc(x)                  quy về 1–9 (11→2, 22→4, 33→6)
       S.co(x)                   true nếu số x xuất hiện ở bất kỳ chỉ số cốt lõi nào
     noiDung có thể là chuỗi hoặc function(S){ return "..." }.
     ===================================================================== */
  lienKet: [
    // Ví dụ (bỏ dấu // để bật):
    // { ten: "Đường Đời và Linh Hồn trùng nhau",
    //   dieuKien: S => S.goc(S.duongDoi) === S.goc(S.linhHon),
    //   noiDung: S => "Con đường sống và khao khát bên trong cùng là số " + S.goc(S.duongDoi) + "..." },
  ]
};
