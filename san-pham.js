/* Catalogue Thiên Thanh – dữ liệu sản phẩm.
   gia: giá lẻ (số, VNĐ). Để null nếu chưa có -> hiển thị "Liên hệ".
   anh: [id ảnh Google Drive, nhãn]. Ảnh đã tải về nằm ở img/<id>.jpg
   Tuỳ chọn: giaGoc (giá cũ, hiện gạch ngang khi sale), moi:true (hiện ở "Hàng mới về"),
   vienM2 (số viên cho 1 m², hiện ô tính theo m²). */
var HOTLINE = "0788 696 819";        // ví dụ "0901 234 567" – chị gửi số thì điền vào đây
var ZALO = "0788696819";

var NHOM = [
  {ma:"1K", ten:"Bồn cầu 1 khối"},
  {ma:"2K", ten:"Bồn cầu 2 khối"},
  {ma:"XOM", ten:"Bồn cầu xổm & két treo"},
  {ma:"LVB", ten:"Lavabo"},
  {ma:"TIEU", ten:"Bồn tiểu nam"},
  {ma:"BONG", ten:"Gạch bông gió"},
  {ma:"GKS", ten:"Gạch kính sáng"},
  {ma:"SALE", ten:"Sale – Thanh lý"}
];

var SAN_PHAM = [
 {ma:"CK30", ten:"Slim", nhom:"1K", gia:4650000, mota:"Bồn cầu 1 khối. Men Ultra Ceramic chống bám bẩn, kháng khuẩn. Xả 2 nút 3.5L/6L. Nắp êm. Xả Triple Vortex + Siphon Jet.", kt:"690 × 373 × 765 mm",
  anh:[["1CfRHIkw7vB3j6H13p7SBT2XxVLso0XFw","Phối cảnh"],["1VGgxhD4cQWoQnRzwvqVOsHbQfbLQSwCe","Phối cảnh 2"],["1yxRxst04P_cQ-33RqDIsRV0Zlv-fKjHD","Thông số"]]},
 {ma:"CK32", ten:"Vega", nhom:"1K", gia:4380000, mota:"Bồn cầu 1 khối. Men Ultra Ceramic. Xả 2 nút 3.5L/6L. Nắp êm. Xả Double Vortex + Wash Down, vành Rimless không khe rãnh.", kt:"725 × 392 × 680 mm",
  anh:[["1kUDDm2p6BpD7-n5Xma8toSQvNk3sbreU","Phối cảnh"],["1oSrRc5rCp1X9gWHZpkhvKV6N-s5cNzKx","Phối cảnh 2"],["1HQwF1b2kufCmH8djnJFBW2wl1dnR7r15","Thông số"],["1U7ol3tAB5wzFIGb0sJ2NpO0D71Q9SGbR","Ảnh thật"],["1u87sAKosAWY586Kf5EJRCJCgDPEdXknY","Ảnh thật 2"]]},
 {ma:"CK66", ten:"Galaxy", nhom:"1K", gia:4650000, mota:"Bồn cầu 1 khối, nắp êm, men Nano chống bám bẩn.", kt:"690 × 376 × 696 mm",
  anh:[["1_1Iihhh6e3fWeqzKQhwOcBPjbQyPKj6x","Phối cảnh"],["1xw71S5y0noMLZcGGhKN-D_FlOUS9B9cy","Phối cảnh 2"],["1TvIr_GEyV1StLMP3PXuE7QB8VKR_Jv2P","Ảnh thật"],["1xsUxRxNijEqkIEejNIsD8Yn6sPmpbFMR","Ảnh thật 2"],["1tIBFVZijynOwxHQ1oajg2TlNuGuOTJZa","Ảnh thật 3"]]},
 {ma:"CK67", ten:"Water", nhom:"1K", gia:4100000, mota:"Bồn cầu 1 khối, nắp êm, men Nano chống bám bẩn.", kt:"648 × 368 × 710 mm",
  anh:[["1oAm9QGty1CdCsBcia3pGcM0K6y9Nn_3z","Phối cảnh"],["1TlCO69GNvwTQCc2gSre4M3WQF2sgdQhV","Phối cảnh 2"],["1Z-blsfxhtJm_XeujRmCZA3J8adyikxiG","Ảnh thật"],["1wUAuLhz-9YliggRVRMLn2THMmJswzzT-","Ảnh thật 2"]]},
 {ma:"CK69", ten:"River", nhom:"1K", gia:4100000, mota:"Bồn cầu 1 khối, nắp êm, men Nano chống bám bẩn.", kt:"644 × 367 × 745 mm",
  anh:[["1F0kiFfRazDkxShDa-hDbt-b1P7AfiWRk","Phối cảnh"],["1K2bnzqEBZVGNJOok5KyZE6FACnMH-BUg","Phối cảnh 2"],["1JbwfKe7Gg2LCu1Wpqw6fY_oR3S9oPOkv","Ảnh thật"],["1JtHooKELv_86TYQMlydq8LoRE2FV1B_V","Ảnh thật 2"],["18Q1fO9d_B5_gfaktptVPBtktKm_ZfWfV","Ảnh thật 3"]]},
 {ma:"CK79", ten:"Everest", nhom:"1K", gia:4580000, mota:"Bồn cầu 1 khối, nắp êm, men Nano chống bám bẩn.", kt:"693 × 382 × 692 mm",
  anh:[["1jYxA4KO_t0VBZDU5lLZ3JT12NM2-stV_","Phối cảnh"],["1sdEvBwOClZjIT4q-yxOIWPqXZUWkER9n","Phối cảnh 2"],["1RIexfJkcQpXCkqNAaLsJVCnHYuYySbT6","Ảnh thật"],["1noMSuhZAzId8rGeLgR03Kt9YmLwK7o_S","Ảnh thật 2"]]},
 {ma:"CK99", ten:"Lux", nhom:"1K", gia:5880000, mota:"Bồn cầu 1 khối dáng liền khối hiện đại, nắp êm mỏng.", kt:"684 × 373 × 637 mm",
  anh:[["1navZliW0nXoWDGEMKeeIkG8wIeFBYhlK","Phối cảnh"],["1_PPGDhFGvNf-ikszaecvIJw2weZb5Mdz","Phối cảnh 2"],["1YGx8VCzh2WufaiwGdee1xXiPpQw-Io6E","Ảnh thật"],["1n1-pDrRpz2WFpFGkw4IOBqUXwnstLyEi","Ảnh thật 2"]]},
 {ma:"CKA300", ten:"A300", nhom:"1K", gia:4380000, mota:"Bồn cầu 1 khối dáng tròn liền khối, nắp êm mỏng.", kt:"610 × 384 × 706 mm",
  anh:[["1G90FzvifQdPt-4F5zNajb1YIgryW0wDK","Phối cảnh"],["1Tc0R3MdBb2MYhnyeCNzzr9_4dLhGGC8w","Phối cảnh 2"],["1JT3NHJemtvEEQIZ247eG5560Hd4VqjdA","Ảnh thật"],["1exS-8XLKYKvOt8p3i7wbqDTNvUU6sDqT","Ảnh thật 2"]]},
 {ma:"CD48", ten:"King", nhom:"2K", gia:2590000, mota:"Bồn cầu 2 khối, nắp êm.", kt:"715 × 360 × 755 mm",
  anh:[["1dAAhpsPSgukCrpzosUp8Je2cPV1e3OPO","Phối cảnh"],["171ZNiKDxuAYjsmVZg8Ks45o-hQJK0q5K","Phối cảnh 2"],["1mFEIYXrvaGTSeZbD3G4PKN5rDPsDwffa","Ảnh thật"]]},
 {ma:"CD44", ten:"Queen", nhom:"2K", gia:null, mota:"Bồn cầu 2 khối, nắp êm.", kt:"",
  anh:[["1oWd7CJQPr6vBj2YitRCmVW8M0V58vO24","Phối cảnh"],["1kTvbfQG3Iwi8MmyrIwcUY7B69Bv5oDmk","Phối cảnh 2"],["1Zz9VYrR78AHoW2u24q3EefcChro9mTvT","Ảnh thật"]]},
 {ma:"CD70", ten:"Waves", nhom:"2K", gia:2590000, mota:"Bồn cầu 2 khối, nắp êm, nút xả nhấn trên két.", kt:"718 × 376 × 792 mm",
  anh:[["1U0EsgfpAj9ul6B0tzGujeADsEZBCb0Nd","Phối cảnh"],["1n4R8TGKbXIJ_SvByxCT5XNpUKOHlqp7s","Phối cảnh 2"],["1b-p9DdLJOTMQI1zPLwV3cTWr8SAB2Vjs","Ảnh thật"]]},
 {ma:"CD07G", ten:"Ruby-I", nhom:"2K", gia:2450000, mota:"Bồn cầu 2 khối, phụ kiện tay gạt, nắp thường.", kt:"720 × 393 × 765 mm",
  anh:[["1m8-JvqIBlXz7pyMQfrqWuHmnpj_55rdC","Phối cảnh"],["1WHrb5UgN9kywVpxMqeferrqlcVDOyqTQ","Phối cảnh 2"],["1-OJsLtwu1ZZavbuYK89EqvYR3H2BqCIV","Ảnh thật"],["1pr6ZJaUivZY90GMW_p2JRk3y1XfKoJeL","Ảnh thật 2"]]},
 {ma:"CE01", ten:"Era", nhom:"2K", gia:2200000, mota:"Bồn cầu 2 khối cỡ nhỏ (dòng trẻ em), tay gạt, nắp thường. Tâm xả 120 mm.", kt:"560 × 345 × 635 mm",
  anh:[["1UEPlcm1AahVBNLCbRHOsD-8Sxh835-f0","Phối cảnh"],["1xNKtJR17GPBiWLkdCDQpTgTbgU6hTn5V","Phối cảnh 2"],["1qPuaXIOew-16MtYH7NdjUJzdrO0-fV3r","Ảnh thật"]]},
 {ma:"CT04", ten:"Xổm + két treo", nhom:"XOM", gia:680000, giaPhu:"Thùng nước treo TT06 (bộ xả gạt): 880.000 đ", mota:"Bồn cầu xổm kèm thùng nước treo tường, tay gạt.", kt:"Bàn cầu xổm 515 × 425 × 252 mm",
  anh:[["1McJ6acOautdazPuRv0arYB7vuS3s8Xmi","Phối cảnh"],["1x78UUrR-G6LawOw5_E6NczyatpCXEVPZ","Ảnh thật"]]},
 {ma:"LD01", ten:"Lavabo đặt bàn", nhom:"LVB", gia:1230000, mota:"Lavabo đặt dương bàn, dáng chữ nhật. Men Nano chống bám bẩn, diệt khuẩn. Giá chưa gồm mặt đá.", kt:"475 × 491 × 133 mm",
  anh:[["1O8o3qKyyHkCZ9peWKw-YZGl5nsHlEJ_n","Phối cảnh"],["1dSypuuBmH2HGeobzumWrPLlEcZ1aDXyl","Phối cảnh 2"],["1H_ubg8ZTT2fEZ7ABgfC2XMd7flnNkcjj","Thông số"]]},
 {ma:"LD02", ten:"Lavabo đặt bàn", nhom:"LVB", gia:1230000, mota:"Lavabo đặt dương bàn, dáng bát tròn. Men Nano. Giá chưa gồm mặt đá.", kt:"400 × 400 × 170 mm",
  anh:[["15sqfvfGPhdBMVhgrtJNa_ZMqMrAisv4Q","Phối cảnh"],["1ZP4exJeGlU9s-fIG8L3G4krtvVZpSRZa","Phối cảnh 2"],["1xMdXK_09iR-hr6m_g6_JGcDDciRhnGz4","Thông số"]]},
 {ma:"LD03", ten:"Lavabo đặt bàn", nhom:"LVB", gia:1230000, mota:"Lavabo đặt dương bàn, dáng oval. Men Nano. Giá chưa gồm mặt đá.", kt:"425 × 510 × 180 mm",
  anh:[["1iQs5izAnHh-UsKnHrqzlKdEQHqdg_6x4","Phối cảnh"],["1YxRtrduxonk74F3cO6asF2vw7i9hI3hY","Phối cảnh 2"],["1TInV-DclXP_SL4r4wSxOO1MQpdRk36X1","Thông số"]]},
 {ma:"LD05", ten:"Lavabo đặt bàn", nhom:"LVB", gia:1590000, mota:"Lavabo đặt dương bàn, dáng trụ tròn. Men Nano. Giá chưa gồm mặt đá.", kt:"415 × 415 × 150 mm",
  anh:[["1bKgT3OfQurxou3J2MI3Y19DJIfi3uyYy","Phối cảnh"],["1PxlRdUEHX27aJE5W-eOpXkHLjhcU5gba","Phối cảnh 2"],["1juTW_fSAPDqcm2S7LgbdcT-vzJ_uFtXR","Thông số"]]},
 {ma:"LB01", ten:"Lavabo âm bàn", nhom:"LVB", gia:800000, mota:"Lavabo âm bàn dáng oval, men Ultra Ceramic chống bám bẩn, kháng khuẩn. Giá chưa gồm vòi và mặt đá.", kt:"440 × 535 × 195 mm",
  anh:[["17VKr1v-GiZAf59W0Gmw9HRoo3UEeg0dI","Phối cảnh"],["1PXpbK3Sg-jScm1OanQGDc4ekrTwEyLVJ","Phối cảnh 2"],["1yM2SVTR69igGieBlGSYhqm1kxXGCgT0-","Ảnh thật"]]},
 {ma:"LT03", ten:"Lavabo treo + chân treo", nhom:"LVB", gia:680000, giaPhu:"Chân treo PT03: 530.000 đ", mota:"Lavabo treo tường kết hợp chân treo PT03. Men Nano chống bám bẩn, diệt khuẩn.", kt:"Lavabo 427 × 487 × 190 mm · Chân 285 × 215 × 368 mm",
  anh:[["1E5nSiyEhTpksxqAgP44XvSYtIU6lJ1F3","Phối cảnh"],["1pPYR2hcId18Nsz7K4gCAkpnRb5B5V8-B","Phối cảnh 2"],["1-Lk2Vd_bnaLXd210tZxI-4W2TOpIdWRU","Thông số"]]},
 {ma:"LT04", ten:"Lavabo treo tường", nhom:"LVB", gia:590000, mota:"Lavabo treo tường, men Nano kháng khuẩn.", kt:"425 × 490 × 190 mm",
  anh:[["1hhMDTwha9L6i2o1xplwHD9I9HxVGPlUv","Phối cảnh"],["1VqCdGhZbO9lKmV-3Q8GrxANmKwIzIzfW","Ảnh thật"],["1h2pVpXwedBRxYIU2bXug57Om-uJ4dctx","Ảnh thật 2"],["1OesZ2MKy7hRdO0iD9ROEquUFX5PBEPfA","Ảnh thật 3"]]},
 {ma:"LT04-CD", ten:"Lavabo LT04 + chân dài", nhom:"LVB", gia:590000, giaPhu:"Chân đứng PDY100: 530.000 đ", mota:"Lavabo LT04 treo tường kết hợp chân đứng PDY100.", kt:"Lavabo 425 × 490 × 190 mm · Chân 200 × 255 × 699 mm",
  anh:[["1ywPRnxsX7suiZSZydCiK4f6k9AKHFrnw","Phối cảnh"],["1_OAK8u9oBbmuWCvCGJrwVxUSq6OAmp8A","Ảnh thật"],["12LxfPTRV7MpC6ZLnSOCZWReV7MnKYapk","Ảnh thật 2"]]},
 {ma:"LT04-CT", ten:"Lavabo LT04 + chân treo", nhom:"LVB", gia:590000, giaPhu:"Chân treo PT04: 530.000 đ", mota:"Lavabo LT04 treo tường kết hợp chân treo PT04.", kt:"Lavabo 425 × 490 × 190 mm · Chân 280 × 210 × 365 mm",
  anh:[["11DR5Ej4C0XpMwFM15IpY7GE9o0fCngWZ","Phối cảnh"],["1hGnCR7kJeMI7f2iwS2nW278XM0vpZ5_p","Ảnh thật"]]},
 {ma:"LV02", ten:"Lavabo vuông + chân", nhom:"LVB", gia:1700000, giaPhu:"Giá chậu + chân PV02. Chậu riêng: 1.280.000 đ", mota:"Lavabo vuông treo tường kèm chân lavabo.", kt:"Chậu 410 × 535 × 115 mm · Chân 290 × 245 × 347 mm",
  anh:[["1mcRNvghpLUgn0QliArlFRCuzQxFuZZAx","Phối cảnh"],["1ogca64jUpwFZeHMCtnfGCcxMl2CEjHgt","Phối cảnh 2"],["10YwDTLyl90fR0BR72Xh-eC638RcjZowP","Ảnh thật"],["1RRxOEgaWLwc7eEohWW54yyozafn86WuS","Ảnh thật 2"]]},
 {ma:"UT14", ten:"Bồn tiểu nam", nhom:"TIEU", gia:1180000, mota:"Bồn tiểu nam treo tường, hệ thống xả vành. Men Nano chống bám bẩn, diệt khuẩn.", kt:"262 × 322 × 730 mm",
  anh:[["1iood6z2BNI_WTAh688YVBAcJIZNw-3NA","Phối cảnh"],["1OFDF20Uf_rD6J1BoNAfIAkptgLX5z7-r","Phối cảnh 2"],["1SDffj6tV3loAWzAUQyqubVuNvTDCghL0","Thông số"]]},
 {ma:"UT15", ten:"Bồn tiểu nam", nhom:"TIEU", gia:980000, mota:"Bồn tiểu nam treo tường, men Nano kháng khuẩn.", kt:"267 × 335 × 580 mm",
  anh:[["1nJo6ZFbkl7QBl7C9ozutnArrdd1UeFn8","Phối cảnh"],["1zPzrcyf3cqBb8umRCTbBvEl0BiuPIDJ_","Ảnh thật"]]},
 {ma:"UT01", ten:"Bồn tiểu nam", nhom:"TIEU", gia:590000, mota:"Bồn tiểu nam treo tường dáng tròn, men Nano kháng khuẩn.", kt:"245 × 270 × 390 mm",
  anh:[["1zjBP9WmlE-2sxkOrahlybj96QoqiGYo0","Phối cảnh"],["1f-MzPRyMPRIPewvBiszK1DF8XQ9NvAha","Phối cảnh 2"],["1SxJjUldRyxdTqzb9Fdo2vOGDoW1cNTkH","Ảnh thật"]]},
 {ma:"BM001", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM001", "Ảnh mẫu"]]},
 {ma:"BM002", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM002", "Ảnh mẫu"], ["BM002-ghep4", "Ghép 4 viên"]]},
 {ma:"BM003", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM003", "Ảnh mẫu"], ["BM003-ghep4", "Ghép 4 viên"]]},
 {ma:"BM004", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM004", "Ảnh mẫu"], ["BM004-ghep4", "Ghép 4 viên"]]},
 {ma:"BM005", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM005", "Ảnh mẫu"], ["BM005-ghep4", "Ghép 4 viên"]]},
 {ma:"BM006", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM006", "Ảnh mẫu"]]},
 {ma:"BM007", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM007", "Ảnh mẫu"], ["BM007-ghep4", "Ghép 4 viên"]]},
 {ma:"BM008", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM008", "Ảnh mẫu"]]},
 {ma:"BM009", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM009", "Ảnh mẫu"]]},
 {ma:"BM010", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM010", "Ảnh mẫu"]]},
 {ma:"BM011", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM011", "Ảnh mẫu"]]},
 {ma:"BM012", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM012", "Ảnh mẫu"], ["BM012-ghep4", "Ghép 4 viên"]]},
 {ma:"BM013", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM013", "Ảnh mẫu"]]},
 {ma:"BM014", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM014", "Ảnh mẫu"]]},
 {ma:"BM015", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM015", "Ảnh mẫu"]]},
 {ma:"BM016", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM016", "Ảnh mẫu"]]},
 {ma:"BM017", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM017", "Ảnh mẫu"]]},
 {ma:"BM018", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM018", "Ảnh mẫu"], ["BM018-ghep4", "Ghép 4 viên"]]},
 {ma:"BM019", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM019", "Ảnh mẫu"], ["BM019-ghep4", "Ghép 4 viên"]]},
 {ma:"BM020", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM020", "Ảnh mẫu"], ["BM020-ghep4", "Ghép 4 viên"]]},
 {ma:"BM021", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM021", "Ảnh mẫu"]]},
 {ma:"BM022", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM022", "Ảnh mẫu"]]},
 {ma:"BM024", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM024", "Ảnh mẫu"]]},
 {ma:"BM025", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM025", "Ảnh mẫu"], ["BM025-ghep4", "Ghép 4 viên"]]},
 {ma:"BM026", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM026", "Ảnh mẫu"]]},
 {ma:"BM027", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM027", "Ảnh mẫu"]]},
 {ma:"BM028", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM028", "Ảnh mẫu"]]},
 {ma:"BM029", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM029", "Ảnh mẫu"]]},
 {ma:"BM030", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM030", "Ảnh mẫu"], ["BM030-ghep4", "Ghép 4 viên"]]},
 {ma:"BM031", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM031", "Ảnh mẫu"]]},
 {ma:"BM032", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM032", "Ảnh mẫu"]]},
 {ma:"BM033", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM033", "Ảnh mẫu"]]},
 {ma:"BM034", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM034", "Ảnh mẫu"]]},
 {ma:"BM035", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM035", "Ảnh mẫu"]]},
 {ma:"BM036", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.", kt:"190 × 190 × 65 mm",
  anh:[["BM036", "Ảnh mẫu"]]},
 {ma:"BM038", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM038", "Ảnh mẫu"]]},
 {ma:"BM039", ten:"Bông gió", nhom:"BONG", gia:29900, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch bông gió (gạch thông gió) màu trắng, dùng xây tường rào, vách ngăn, lấy sáng và thông gió.",
  anh:[["BM039", "Ảnh mẫu"]]},
 {ma:"GKS-KC", ten:"Gạch kính Kim Cương", nhom:"GKS", gia:55000, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch kính lấy sáng, vân kim cương.",
  anh:[["GKS-KC","Ảnh mẫu"]]},
 {ma:"GKS-BB", ten:"Gạch kính Bọt biển", nhom:"GKS", gia:55000, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch kính lấy sáng, vân bọt biển.",
  anh:[["GKS-BB","Ảnh mẫu"]]},
 {ma:"GKS-SD", ten:"Gạch kính Sọc đũa", nhom:"GKS", gia:55000, giaPhu:"Giá 1 viên", vienM2:25, moi:true, mota:"Gạch kính lấy sáng, vân sọc đũa.",
  anh:[["GKS-SD","Ảnh mẫu"]]},
 {ma:"BK990", ten:"Bồn cầu (thanh lý)", nhom:"SALE", gia:2199000, mota:"Hàng sale – thanh lý, số lượng có hạn.",
  anh:[["BK990-phoi-canh","Phối cảnh"],["BK990","Ảnh thật"]]}
];

/* Công trình đã làm: mỗi công trình { ten, diaChi, mau: "mã sản phẩm dùng", anh: ["ten-file-anh"] }.
   Ảnh để trong img/cong-trinh/<ten-file-anh>.jpg. Danh sách trống thì mục này tự ẩn. */
var CONG_TRINH = [
];

/* ---------- Thông tin cửa hàng, dùng chung cho catalogue và app ---------- */
var CUA_HANG = {
  tenDayDu: "Công ty TNHH TM DV Xây Dựng Tín Thuận Phát",
  mst: "1402164754",
  diaChi: "Số 576 Lê Văn Cử, Phường Cao Lãnh, Tỉnh Đồng Tháp",
  banDo: "https://www.google.com/maps/search/?api=1&query=576+L%C3%AA+V%C4%83n+C%E1%BB%AD%2C+Cao+L%C3%A3nh%2C+%C4%90%E1%BB%93ng+Th%C3%A1p",
  banDoNhung: "https://maps.google.com/maps?q=576+L%C3%AA+V%C4%83n+C%E1%BB%AD%2C+Cao+L%C3%A3nh%2C+%C4%90%E1%BB%93ng+Th%C3%A1p&z=16&output=embed"
};

/* Giới thiệu cửa hàng (theo thư chào giá 2026). */
var GIOI_THIEU = {
  tieuDe: "Về Tín Thuận Phát",
  mo: "Công ty TNHH Thương Mại Dịch Vụ Xây Dựng Tín Thuận Phát có hơn 10 năm chuyên cung cấp thiết bị vệ sinh cho nhà ở và công trình, đặc biệt là công trình trường học. Chúng tôi cung cấp thiết bị mới, thay thế phụ kiện hư hỏng và sửa chữa nhà vệ sinh, góp phần mang lại không gian sạch đẹp, an toàn, tiết kiệm và tiện nghi.",
  so: [["10+", "năm kinh nghiệm"], ["Chính hãng", "có hóa đơn, nguồn gốc rõ ràng"], ["Toàn tỉnh", "phục vụ tận nơi tại Đồng Tháp"]],
  dichVu: [
    "Cung cấp bồn cầu, lavabo, bồn tiểu, vòi nước, vòi xịt của các thương hiệu thông dụng như Thiên Thanh, Viglacera, HC, INAX…",
    "Cung cấp và lắp đặt thiết bị vệ sinh chính hãng, có hóa đơn và chứng nhận nguồn gốc.",
    "Sửa chữa hệ thống cấp thoát nước, xử lý rò rỉ, nghẹt.",
    "Thay thế phụ kiện nhà vệ sinh hư hỏng.",
    "Bảo trì, kiểm tra định kỳ cho trường học, cơ quan theo nhu cầu."
  ],
  camKet: [
    "Khảo sát và báo giá miễn phí.",
    "Thi công nhanh, hạn chế ảnh hưởng đến sinh hoạt và việc dạy học.",
    "Thiết bị chính hãng, bảo hành rõ ràng.",
    "Giá hợp lý, không qua trung gian, xuất hóa đơn VAT theo yêu cầu.",
    "Phục vụ tận nơi trên toàn tỉnh Đồng Tháp."
  ]
};

/* Mã sản phẩm bán chạy (hiện ở mục "Bán chạy"). Sửa danh sách này theo thực tế. */
var BAN_CHAY = ["CK30", "CK32", "CD48", "LD01", "LT04", "BM005", "BM001", "UT01"];

/* Mã sản phẩm có mẫu trưng bày tại cửa hàng (hiện nhãn "Có mẫu tại cửa hàng"). Sửa theo thực tế. */
var CO_MAU = ["CK32", "CK66", "CK67", "CK69", "CK79", "CK99", "CKA300", "CD48", "CD70", "CD07G", "CE01", "CT04",
  "LB01", "LT04", "LV02", "UT15", "UT01", "BK990"];

/* Chính sách: "Đang cập nhật" sẽ được thay khi cửa hàng chốt nội dung. */
var CHINH_SACH = [
  {ten: "Bảo hành", nd: "Đang cập nhật"},
  {ten: "Đổi trả", nd: "Đang cập nhật"},
  {ten: "Giao hàng", nd: "Đang cập nhật"},
  {ten: "Thanh toán", nd: "Đang cập nhật"}
];

/* Bài tư vấn ngắn: tieuDe, tomTat, doan (mỗi phần tử là 1 đoạn). */
var TU_VAN = [
  {tieuDe: "Nên chọn bồn cầu 1 khối hay 2 khối?", tomTat: "Khác nhau ở kiểu dáng, độ dễ lau chùi và giá.",
   doan: ["Bồn cầu 1 khối: thân và két nước liền nhau, không có khe nối nên dễ lau, dáng gọn và sang hơn. Giá thường cao hơn.",
          "Bồn cầu 2 khối: két nước rời, giá mềm hơn, dễ thay phụ kiện. Hợp nhà phố, phòng trọ, công trình cần tiết kiệm.",
          "Trước khi mua nên đo tâm xả (khoảng cách từ tường tới tâm lỗ thoát) và so với thông số kích thước của mẫu."]},
  {tieuDe: "Cách tính số gạch bông gió theo m²", tomTat: "Khoảng 25 viên cho 1 m², cộng thêm 5% hao hụt.",
   doan: ["Đo chiều dài × chiều cao bức tường cần ốp để ra số m².",
          "Số viên = m² × 25, rồi cộng thêm khoảng 5% để bù viên vỡ khi cắt và vận chuyển.",
          "Ví dụ tường 4 m²: 4 × 25 = 100 viên, cộng 5% là 105 viên. Trong app có ô tính sẵn, nhập m² là ra số viên và thành tiền."]},
  {tieuDe: "Chọn lavabo đặt bàn hay treo tường?", tomTat: "Tùy diện tích phòng tắm và có mặt đá hay không.",
   doan: ["Lavabo đặt bàn: đặt trên mặt đá hoặc tủ, đẹp và hiện đại, cần thêm mặt đá.",
          "Lavabo treo tường: gắn thẳng lên tường, tiết kiệm diện tích và chi phí, hợp phòng tắm nhỏ.",
          "Giá lavabo trong catalogue chưa gồm vòi nước và mặt đá, nhớ cộng thêm khi dự trù."]}
];

/* Combo giá tốt: ma = danh sách mã sản phẩm; giaCombo = giá cả bộ (để null nếu chưa chốt -> hiện "Liên hệ"). */
var COMBO = [
  {ten: "Combo 1 khối + lavabo đặt bàn", ma: ["CK30", "LD01"], giaCombo: null},
  {ten: "Combo tiết kiệm 2 khối + lavabo treo", ma: ["CD48", "LT04"], giaCombo: null},
  {ten: "Combo cao cấp", ma: ["CK99", "LV02"], giaCombo: null}
];

/* Tin tức & khuyến mãi mặc định. Khi Google Sheets có trang TinTuc (có ít nhất 1 bài) thì web và app lấy bài từ Sheets.
   ngay: "dd/mm/yyyy"; loai: "Khuyến mãi" hoặc "Tin tức"; anh: mã ảnh trong img/ (tuỳ chọn); ma: mã sản phẩm liên quan (tuỳ chọn). */
var TIN_TUC = [
  {ngay: "10/12/2026", loai: "Tin tức", tieuDe: "Ra mắt app đặt hàng Tín Thuận Phát",
   tomTat: "Xem giá, phối bộ phòng tắm, lưu báo giá PDF và đặt hàng qua Zalo ngay trên điện thoại.",
   noiDung: ["Khách có thể xem hình, giá bán lẻ, thêm vào giỏ và gửi đơn qua Zalo cho cửa hàng.",
             "App có ô tính số gạch theo m², phối bộ phòng tắm và lưu báo giá ra PDF.",
             "Cài app ra màn hình điện thoại: quét mã QR trên catalogue hoặc mở link app rồi chọn Thêm vào màn hình chính."]},
  {ngay: "10/12/2026", loai: "Khuyến mãi", tieuDe: "Thanh lý bộ BK990 giá 2.199.000 đ", ma: "BK990", anh: "BK990-phoi-canh",
   tomTat: "Hàng sale – thanh lý, số lượng có hạn.",
   noiDung: ["Bộ BK990 đang thanh lý giá 2.199.000 đ, số lượng có hạn.", "Gọi hoặc nhắn Zalo 0788 696 819 để giữ hàng."]},
  {ngay: "10/12/2026", loai: "Tin tức", tieuDe: "Hàng mới về: 37 mẫu gạch bông gió", ma: "BM005",
   tomTat: "Gạch bông gió nhiều hoa văn cho tường rào, vách ngăn, giá 29.900 đ/viên.",
   noiDung: ["Cửa hàng vừa về 37 mẫu gạch bông gió (BM001–BM039), giá 29.900 đ/viên.",
             "Khoảng 25 viên cho 1 m². Trên app có ô nhập số m² để tính sẵn số viên và thành tiền."]}
];

/* Mã có khối 3D trong Phối cảnh 360° (app/phoi-canh.html). Thêm mã ở đây thì kết xuất ảnh theo scripts/phoi-canh/README.md. */
var MAU_3D = ["CK30", "CK32", "CK66", "CK67", "CK69", "CK79", "CK99", "CKA300", "CD48", "CD44", "CD70", "CD07G", "CE01", "CT04", "BK990",
  "LD01", "LD02", "LD03", "LD05", "LB01", "LT03", "LT04", "LT04-CD", "LT04-CT", "LV02",
  "UT14", "UT15", "UT01",
  "BM001", "BM002", "BM003", "BM004", "BM005", "BM006", "BM007", "BM008", "BM009", "BM010", "BM011", "BM012", "BM013", "BM014",
  "BM015", "BM016", "BM017", "BM018", "BM019", "BM020", "BM021", "BM022", "BM024", "BM025", "BM026", "BM027", "BM028", "BM029",
  "BM030", "BM031", "BM032", "BM033", "BM034", "BM035", "BM036", "BM038", "BM039", "GKS-KC", "GKS-BB", "GKS-SD"];

/* Kiểu / kích thước để lọc (tự tính từ mô tả và kích thước). */
var KIEU_LOC = [
  {ma: "lvb-dat", ten: "Lavabo đặt bàn", hop: function (p) { return p.nhom === "LVB" && /đặt (dương )?bàn/i.test(p.mota || ""); }},
  {ma: "lvb-am", ten: "Lavabo âm bàn", hop: function (p) { return p.nhom === "LVB" && /âm bàn/i.test(p.mota || ""); }},
  {ma: "lvb-treo", ten: "Lavabo treo tường", hop: function (p) { return p.nhom === "LVB" && /treo tường/i.test(p.mota || ""); }},
  {ma: "bc-gon", ten: "Bồn cầu gọn (dài dưới 700 mm)", hop: function (p) { var d = dai(p); return /^(1K|2K)$/.test(p.nhom) && d && d < 700; }},
  {ma: "bc-lon", ten: "Bồn cầu dài từ 700 mm", hop: function (p) { var d = dai(p); return /^(1K|2K)$/.test(p.nhom) && d >= 700; }}
];
function dai(p) { var m = String(p.kt || "").match(/(\d{3,4})\s*×/); return m ? +m[1] : 0; }

var ANH_HD = ["10YwDTLyl90fR0BR72Xh-eC638RcjZowP", "11DR5Ej4C0XpMwFM15IpY7GE9o0fCngWZ", "15sqfvfGPhdBMVhgrtJNa_ZMqMrAisv4Q", "171ZNiKDxuAYjsmVZg8Ks45o-hQJK0q5K", "17VKr1v-GiZAf59W0Gmw9HRoo3UEeg0dI", "1CfRHIkw7vB3j6H13p7SBT2XxVLso0XFw", "1E5nSiyEhTpksxqAgP44XvSYtIU6lJ1F3", "1F0kiFfRazDkxShDa-hDbt-b1P7AfiWRk", "1G90FzvifQdPt-4F5zNajb1YIgryW0wDK", "1K2bnzqEBZVGNJOok5KyZE6FACnMH-BUg", "1McJ6acOautdazPuRv0arYB7vuS3s8Xmi", "1O8o3qKyyHkCZ9peWKw-YZGl5nsHlEJ_n", "1OFDF20Uf_rD6J1BoNAfIAkptgLX5z7-r", "1PXpbK3Sg-jScm1OanQGDc4ekrTwEyLVJ", "1PxlRdUEHX27aJE5W-eOpXkHLjhcU5gba", "1SxJjUldRyxdTqzb9Fdo2vOGDoW1cNTkH", "1Tc0R3MdBb2MYhnyeCNzzr9_4dLhGGC8w", "1TlCO69GNvwTQCc2gSre4M3WQF2sgdQhV", "1U0EsgfpAj9ul6B0tzGujeADsEZBCb0Nd", "1UEPlcm1AahVBNLCbRHOsD-8Sxh835-f0", "1VGgxhD4cQWoQnRzwvqVOsHbQfbLQSwCe", "1WHrb5UgN9kywVpxMqeferrqlcVDOyqTQ", "1YxRtrduxonk74F3cO6asF2vw7i9hI3hY", "1ZP4exJeGlU9s-fIG8L3G4krtvVZpSRZa", "1_1Iihhh6e3fWeqzKQhwOcBPjbQyPKj6x", "1_PPGDhFGvNf-ikszaecvIJw2weZb5Mdz", "1bKgT3OfQurxou3J2MI3Y19DJIfi3uyYy", "1dAAhpsPSgukCrpzosUp8Je2cPV1e3OPO", "1dSypuuBmH2HGeobzumWrPLlEcZ1aDXyl", "1f-MzPRyMPRIPewvBiszK1DF8XQ9NvAha", "1hhMDTwha9L6i2o1xplwHD9I9HxVGPlUv", "1iQs5izAnHh-UsKnHrqzlKdEQHqdg_6x4", "1iood6z2BNI_WTAh688YVBAcJIZNw-3NA", "1jYxA4KO_t0VBZDU5lLZ3JT12NM2-stV_", "1kTvbfQG3Iwi8MmyrIwcUY7B69Bv5oDmk", "1kUDDm2p6BpD7-n5Xma8toSQvNk3sbreU", "1m8-JvqIBlXz7pyMQfrqWuHmnpj_55rdC", "1mcRNvghpLUgn0QliArlFRCuzQxFuZZAx", "1n4R8TGKbXIJ_SvByxCT5XNpUKOHlqp7s", "1nJo6ZFbkl7QBl7C9ozutnArrdd1UeFn8", "1navZliW0nXoWDGEMKeeIkG8wIeFBYhlK", "1oAm9QGty1CdCsBcia3pGcM0K6y9Nn_3z", "1oSrRc5rCp1X9gWHZpkhvKV6N-s5cNzKx", "1oWd7CJQPr6vBj2YitRCmVW8M0V58vO24", "1ogca64jUpwFZeHMCtnfGCcxMl2CEjHgt", "1pPYR2hcId18Nsz7K4gCAkpnRb5B5V8-B", "1qPuaXIOew-16MtYH7NdjUJzdrO0-fV3r", "1sdEvBwOClZjIT4q-yxOIWPqXZUWkER9n", "1x78UUrR-G6LawOw5_E6NczyatpCXEVPZ", "1xNKtJR17GPBiWLkdCDQpTgTbgU6hTn5V", "1xw71S5y0noMLZcGGhKN-D_FlOUS9B9cy", "1ywPRnxsX7suiZSZydCiK4f6k9AKHFrnw", "1zPzrcyf3cqBb8umRCTbBvEl0BiuPIDJ_", "1zjBP9WmlE-2sxkOrahlybj96QoqiGYo0"];   // ảnh có bản nét trong img/hd, tự ghi bởi scripts/anh-hd.py
