export interface StepVisualData {
  title: string;
  url: string;
  statusText: string;
  consoleLogs: string[];
}

export const SIMULATION_STEPS: StepVisualData[] = [
  {
    title: "Bước 1: Đăng nhập hệ thống chính",
    url: "https://secure.kyujinbox.com/login",
    statusText: "Đang nhập thông tin email và mật khẩu tại trang đăng nhập chính...",
    consoleLogs: [
      "[INFO] Khởi tạo trình duyệt Chromium Playwright...",
      "[INFO] Điều hướng đến trang đăng nhập chính: https://secure.kyujinbox.com/login",
      "[INFO] Đã tìm thấy selector: input#login_email",
      "-> Nhập email tài khoản: 'media@dym.jp'",
      "[INFO] Đã tìm thấy selector: input#login_password",
      "-> Nhập mật khẩu bảo mật: 'VDZFm5c9PIGej876' [MASKED]",
      "[INFO] Click nút 'ログイン' (button#BtnLogin) để gửi thông tin...",
      "[SUCCESS] Đăng nhập hệ thống thành công. Đang chờ điều hướng..."
    ]
  },
  {
    title: "Bước 2: Đăng nhập theo đường link ID",
    url: "https://saiyo.kyujinbox.com/ptr/saiyo_login/5692-1933",
    statusText: "Đang ủy quyền tự động bằng Token Saiyo ID...",
    consoleLogs: [
      "[INFO] Đăng nhập thành công, điều hướng sang liên kết Token ID...",
      "-> Truy cập liên kết: https://saiyo.kyujinbox.com/ptr/saiyo_login/5692-1933",
      "[INFO] Đang xử lý phiên đăng nhập Kyujin Box Board thông qua ID...",
      "[SUCCESS] Xác thực thành công. Đã được cấp quyền truy cập hệ thống nhà tuyển dụng."
    ]
  },
  {
    title: "Bước 3: Truy cập Campaign & Tìm chiến dịch mục tiêu",
    url: "https://saiyo.kyujinbox.com/campaign_list",
    statusText: "Đang quét danh sách Chiến dịch và tìm kiếm Campaign có tên '全'...",
    consoleLogs: [
      "[INFO] Điều hướng đến trang quản lý chiến dịch: https://saiyo.kyujinbox.com/campaign_list",
      "[INFO] Đang tải danh sách chiến dịch...",
      "[INFO] Tìm kiếm phần tử Campaign mục tiêu có tên chứa chữ: '全'",
      "[INFO] Tìm thấy liên kết: a.cpName-link chứa text '全'",
      "-> Click vào Campaign '全' để thiết lập..."
    ]
  },
  {
    title: "Bước 4: Bộ lọc 求人ラベル (Nhãn tin tuyển dụng)",
    url: "https://saiyo.kyujinbox.com/campaign_detail/all",
    statusText: "Đang thiết lập bộ lọc nhãn tuyển dụng theo cấu hình...",
    consoleLogs: [
      "[INFO] Đã chuyển đến trang chi tiết cài đặt Campaign.",
      "[INFO] Cấu hình yêu cầu lọc nhãn: 'ORG'",
      "[INFO] Quét danh sách '求人ラベル' trên trang...",
      "-> Tìm thấy nhãn: 'ORG' (label.c-form--check__wrap)",
      "-> Tích chọn checkbox nhãn 'ORG' (Check checkbox)...",
      "[INFO] Tìm thấy nút Tìm kiếm: button[data-btn='search']",
      "-> Click nút '検索' (Tìm kiếm) để lọc danh sách tin...",
      "[SUCCESS] Danh sách tin đã được lọc thành công theo nhãn 'ORG'."
    ]
  },
  {
    title: "Bước 5: Thao tác Bỏ chọn và Chọn tất cả tin tuyển dụng",
    url: "https://saiyo.kyujinbox.com/campaign_detail/all#jobs_list",
    statusText: "Đang reset trạng thái và chọn toàn bộ tin đã được lọc...",
    consoleLogs: [
      "[INFO] Đang tiến hành chọn lọc các tin tuyển dụng cho chiến dịch...",
      "-> 1. Tìm nút 'Bỏ chọn tất cả' (すべて外す) [data-name='allRelease']",
      "-> Click 'Bỏ chọn tất cả' để dọn dẹp các lựa chọn cũ...",
      "-> Chờ 1.5 giây để hệ thống đồng bộ...",
      "-> 2. Tìm nút 'Chọn tất cả' (すべて選択) [data-name='allCheck']",
      "-> Click 'Chọn tất cả' để chọn toàn bộ tin hiển thị...",
      "-> Chờ 1.5 giây để lưu tạm..."
    ]
  },
  {
    title: "Bước 6: Xác nhận và Cập nhật cài đặt",
    url: "https://saiyo.kyujinbox.com/campaign_detail/all#confirm",
    statusText: "Kiểm tra số lượng tin đã chọn và thực hiện lưu cập nhật...",
    consoleLogs: [
      "[INFO] Tìm selector đếm số lượng: p.p-cmpTergetJobs__selectedNum span.s-campaignTarget__num__in",
      "==> ĐỌC SỐ LƯỢNG TIN ĐÃ CHỌN THÀNH CÔNG: 545 tin",
      "[INFO] Tìm nút xác nhận: #confirmModalButton",
      "-> Click nút '設定を更新' (Cập nhật cài đặt)...",
      "[SUCCESS] Đã lưu cài đặt chiến dịch thành công lên máy chủ Kyujin Box!"
    ]
  },
  {
    title: "Bước 7: Chụp ảnh màn hình minh chứng",
    url: "https://saiyo.kyujinbox.com/ptr/saiyo_login/5692-1933?success=true",
    statusText: "Đang quay lại trang chủ tuyển dụng để chụp ảnh màn hình lưu trữ...",
    consoleLogs: [
      "[INFO] Điều hướng quay lại liên kết Saiyo Login chính để kiểm định...",
      "[INFO] Chuẩn bị chụp màn hình minh chứng...",
      "[INFO] Đang tạo thư mục: /screenshots",
      "==> LƯU ẢNH CHỤP THÀNH CÔNG: screenshots/success_screenshot_20260625_1125.png",
      "[SUCCESS] Hoàn thành lưu trữ minh chứng tự động.",
      "------------------------------------------------------------",
      "🎉 TIẾN TRÌNH TỰ ĐỘNG HÓA CHẠY HOÀN THÀNH XUẤT SẮC KHÔNG CÓ LỖI! 🎉",
      "------------------------------------------------------------"
    ]
  }
];
