/* Cấu hình app đặt hàng Thiên Thanh.
   API_URL: link Web App của Google Apps Script (file apps-script/Code.gs).
   Để trống = chạy BẢN THỬ (giá lẻ lấy từ catalogue, giá sỉ và tồn kho là số thử). */
var CAU_HINH = {
  API_URL: "https://script.google.com/macros/s/AKfycbzQ5x8K-9CyeSu18HBqKVAiiZRrHgMbTNJlKR6bcSBoZ0oc1WErlE0JQJ4qfW68nAor/exec",
  ZALO_KHACH: "0788696819",   // số Zalo nhận đơn khách lẻ
  ZALO_DAILY: "",   // số Zalo nhận đơn đại lý (trống = dùng ZALO_KHACH)
  HOTLINE: "0788 696 819",
  THU_MUC_ANH: "../img/"   // ảnh dùng chung với catalogue
};
