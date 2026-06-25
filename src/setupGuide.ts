export const setupGuideVi = `### 📘 Hướng Dẫn Cài Đặt và Chạy Kịch Bản Tự Động Hóa Python

Làm theo các bước đơn giản dưới đây để thiết lập môi trường và khởi chạy kịch bản tự động hóa trên máy tính cá nhân hoặc máy chủ ảo (VPS) của bạn.

---

#### 1. Cài đặt Python
Kịch bản được viết bằng Python 3. Đảm bảo bạn đã cài đặt phiên bản Python >= 3.8:
- **Windows**: Tải và cài đặt từ trang chủ [python.org](https://www.python.org/downloads/). Nhớ tích chọn **"Add Python to PATH"** khi cài đặt.
- **macOS / Linux**: Thường đã cài đặt sẵn. Có thể kiểm tra bằng lệnh:
  \`\`\`bash
  python3 --version
  \`\`\`

---

#### 2. Cài đặt các thư viện cần thiết
Mở Terminal (hoặc CMD/PowerShell trên Windows) và chạy các lệnh dưới đây tùy theo phiên bản script bạn chọn:

##### 👉 Dành cho bản Playwright (Khuyên dùng - Ổn định và nhanh hơn):
\`\`\`bash
# Cài đặt Playwright và thư viện hẹn giờ
pip install playwright schedule

# Khởi tạo các nhân trình duyệt của Playwright (Chỉ cần chạy 1 lần duy nhất)
playwright install
\`\`\`

##### 👉 Dành cho bản Selenium:
\`\`\`bash
# Cài đặt Selenium, webdriver-manager để tự quản lý driver, và thư viện hẹn giờ
pip install selenium webdriver-manager schedule
\`\`\`

---

#### 3. Cách cấu hình và chạy Kịch bản

1. Tải file kịch bản **\`.py\`** về máy bằng nút tải nhanh bên trái hoặc copy toàn bộ mã nguồn bên tab bên cạnh.
2. Lưu file với tên tùy ý, ví dụ: \`campaign_automator.py\`.
3. Bạn có thể mở file ra bằng trình soạn thảo (Notepad, VS Code...) để tinh chỉnh các thông số trong phần đầu của file (\`CONFIG\`) nếu muốn.
4. Chạy kịch bản trực tiếp bằng lệnh sau:
   \`\`\`bash
   python campaign_automator.py
   \`\`\`

---

#### 4. Chạy Lập lịch (Scheduling Mode) hoạt động thế nào?
- Khi bạn cấu hình **Run Mode = "schedule"** và đặt giờ ví dụ **"02:00"** (02 giờ sáng hàng ngày), kịch bản Python sẽ sử dụng thư viện \`schedule\`.
- Khi khởi chạy bằng lệnh \`python campaign_automator.py\`, tiến trình sẽ chạy ngầm liên tục và kiểm tra thời gian mỗi giây. Đúng **02:00 AM** mỗi ngày, nó sẽ kích hoạt quy trình tự động thiết lập chiến dịch Kyujin Box mà không cần bạn bấm tay.
- **Mẹo chạy ngầm liên tục trên VPS/Máy chủ:**
  - Để tắt Terminal mà script vẫn chạy trên Linux VPS:
    \`\`\`bash
    nohup python -u campaign_automator.py > automator.log 2>&1 &
    \`\`\`
  - Bạn cũng có thể thiết lập lịch chạy bằng công cụ hệ thống bản địa (Native) như **Crontab** trên Linux hoặc **Windows Task Scheduler** trên Windows để máy chủ tự động gọi kịch bản mà không cần giữ tiến trình Python chạy liên tục.

---

#### 5. Kết quả đầu ra (Screenshots & Logs)
- **Số lượng tin chọn**: Sẽ được in thẳng ra màn hình Console (ví dụ: \`==> SỐ LƯỢNG TIN ĐÃ CHỌN THÀNH CÔNG: 545 tin\`).
- **Thư mục \`screenshots/\`**: Sau khi chạy thành công, kịch bản tự động chụp ảnh trang kết quả với tên tệp dạng \`success_screenshot_YYYYMMDD_HHMM.png\` để bạn làm bằng chứng lưu trữ.
- **Thư mục \`screenshots_error/\`**: Nếu xảy ra lỗi giữa chừng, kịch bản chụp lại màn hình lỗi tại thời điểm đó để bạn dễ dàng tìm hiểu nguyên nhân lỗi.
`;
