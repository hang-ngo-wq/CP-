import { AutomationConfig } from "./types";

export function generatePlaywrightScript(config: AutomationConfig): string {
  const pwd = config.login_password || "VDZFm5c9PIGej876";
  const labelCheckLogic = config.kyujin_label
    ? `
            # --- BƯỚC 4: LỌC TIN TUYỂN DỤNG THEO 求人ラベル ---
            print("Bước 4: Xử lý bộ lọc 求人ラベル...")
            label_text = CONFIG["kyujin_label"]
            print(f"Tìm và tích chọn nhãn: '{label_text}'")
            
            # Cấu trúc: <label class="c-form--check__wrap"> chứa text nhãn
            label_selector = f"label.c-form--check__wrap:has-text('{label_text}')"
            page.wait_for_selector(label_selector, timeout=8000)
            
            # Tìm input type='checkbox' bên trong nhãn đó và click chọn nếu chưa được tích
            checkbox_input = page.locator(f"{label_selector} input[type='checkbox']")
            if not checkbox_input.is_checked():
                checkbox_input.check()
                print(f"Đã tích chọn nhãn '{label_text}'")
            else:
                print(f"Nhãn '{label_text}' đã được chọn từ trước.")
                
            # Click nút 検索 (Tìm kiếm)
            search_button_selector = "button[data-btn='search']"
            print("Click nút Tìm kiếm (検索)...")
            page.wait_for_selector(search_button_selector, timeout=5000)
            page.click(search_button_selector)
            page.wait_for_load_state("networkidle")`
    : `
            # --- BƯỚC 4: LỌC TIN TUYỂN DỤNG THEO 求人ラベル ---
            print("Bước 4: Không cấu hình kyujin_label. Tiến hành tìm kiếm trực tiếp...")
            # Click trực tiếp nút 検索 (Tìm kiếm)
            search_button_selector = "button[data-btn='search']"
            print("Click nút Tìm kiếm (検索)...")
            page.wait_for_selector(search_button_selector, timeout=5000)
            page.click(search_button_selector)
            page.wait_for_load_state("networkidle")`;

  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Kyujin Box Campaign Automator (Playwright Version)
Được phát sinh tự động từ Kyujin Box Campaign Automator Dashboard.
"""

import os
import sys
import time
import json
import datetime
from pathlib import Path
import schedule  # Cài đặt: pip install schedule
from playwright.sync_api import sync_playwright  # Cài đặt: pip install playwright

# --- CẤU HÌNH HỆ THỐNG (LẤY TỪ DASHBOARD) ---
CONFIG = {
    "login_email": "${config.login_email}",
    "login_password": "${pwd}",
    "saiyo_login_id": "${config.saiyo_login_id}",
    "campaign_target_name": "${config.campaign_target_name}",
    "kyujin_label": "${config.kyujin_label}",
    "schedule_time": "${config.schedule_time}",
    "run_mode": "${config.run_mode}"
}

def run_campaign_automation():
    current_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print("-" * 60)
    print(f"[{current_time}] BẮT ĐẦU CHẠY TIẾN TRÌNH TỰ ĐỘNG HÓA CAMPAIGN")
    print("-" * 60)
    
    with sync_playwright() as p:
        # Khởi chạy trình duyệt (Đặt headless=False nếu muốn trực tiếp xem trình duyệt chạy)
        print("[INFO] Đang khởi chạy trình duyệt Chromium...")
        browser = p.chromium.launch(headless=False)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()
        
        try:
            # --- BƯỚC 1: ĐĂNG NHẬP HỆ THỐNG CHÍNH ---
            print("Bước 1: Đang điều hướng đến trang đăng nhập chính...")
            page.goto("https://secure.kyujinbox.com/login", wait_until="load")
            
            print(f"Nhập email: {CONFIG['login_email']}")
            page.fill("input#login_email", CONFIG["login_email"])
            
            print("Nhập mật khẩu...")
            page.fill("input#login_password", CONFIG["login_password"])
            
            print("Click nút Đăng nhập 'ログイン'...")
            page.click("button#BtnLogin")
            
            # Chờ đợi điều hướng sau đăng nhập thành công
            page.wait_for_load_state("networkidle")
            print("[SUCCESS] Đăng nhập hệ thống chính thành công!")
            
            # --- BƯỚC 2: ĐĂNG NHẬP THEO ĐƯỜNG LINK ID ĐƯỢC CUNG CẤP ---
            saiyo_url = f"https://saiyo.kyujinbox.com/ptr/saiyo_login/{CONFIG['saiyo_login_id']}"
            print(f"Bước 2: Điều hướng trực tiếp đến link Saiyo Login ID: {saiyo_url}")
            page.goto(saiyo_url, wait_until="networkidle")
            print("[SUCCESS] Đăng nhập thông qua token Saiyo ID hoàn tất.")
            
            # --- BƯỚC 3: TRUY CẬP DANH SÁCH CAMPAIGN VÀ TÌM KIẾM CAMPAIGN MỤC TIÊU ---
            print("Bước 3: Truy cập danh sách Chiến dịch (Campaign)...")
            page.goto("https://saiyo.kyujinbox.com/campaign_list", wait_until="networkidle")
            
            target_cp = CONFIG["campaign_target_name"]
            print(f"Đang tìm campaign mục tiêu có tên chứa: '{target_cp}'")
            
            # Tìm thẻ chứa tên Campaign mục tiêu dựa vào text
            campaign_link_selector = f"a.cpName-link:has-text('{target_cp}')"
            page.wait_for_selector(campaign_link_selector, timeout=12000)
            
            print(f"Click vào Campaign mục tiêu...")
            page.click(campaign_link_selector)
            page.wait_for_load_state("networkidle")
            print("[SUCCESS] Đã vào trang chi tiết Campaign mục tiêu.")
            ${labelCheckLogic}
            
            # --- BƯỚC 5: THAO TÁC CHỌN TIN TUYỂN DỤNG VÀ CẬP NHẬT ---
            print("Bước 5: Thao tác chọn toàn bộ tin tuyển dụng...")
            
            # 1. Click Bỏ chọn tất cả (すべて外す)
            deselect_all_selector = "button.p-cmpTergetJobs__deselect.s-campaignTarget__deselect[data-name='allRelease']"
            print("-> Click 'Bỏ chọn tất cả' (すべて外す) để reset trạng thái...")
            page.wait_for_selector(deselect_all_selector, timeout=5000)
            page.click(deselect_all_selector)
            time.sleep(1.5)  # Chờ 1.5s để UI đồng bộ phản hồi
            
            # 2. Click Chọn tất cả (すべて選択)
            select_all_selector = "button.p-cmpTergetJobs__select.s-campaignTarget__select[data-name='allCheck']"
            print("-> Click 'Chọn tất cả' (すべて選択) để chọn toàn bộ tin...")
            page.wait_for_selector(select_all_selector, timeout=5000)
            page.click(select_all_selector)
            time.sleep(1.5)
            
            # --- BƯỚC 6: XÁC NHẬN VÀ CHỤP MÀN HÌNH KẾT QUẢ ---
            print("Bước 6: Đọc số lượng tin đã chọn và lưu thay đổi...")
            
            # Đọc số lượng tin đã chọn hiển thị tại thẻ
            num_selector = "p.p-cmpTergetJobs__selectedNum.s-campaignTarget__num[data-name='kyujinSelected'] span.s-campaignTarget__num__in"
            page.wait_for_selector(num_selector, timeout=5000)
            selected_num = page.locator(num_selector).text_content()
            print(f"==> SỐ LƯỢNG TIN ĐÃ CHỌN THÀNH CÔNG: {selected_num.strip()} tin")
            
            # Tìm nút "設定を更新" (Cập nhật cài đặt)
            confirm_button_selector = "#confirmModalButton"
            print("Click nút 'Cập nhật cài đặt' (設定を更新)...")
            page.wait_for_selector(confirm_button_selector, timeout=5000)
            page.click(confirm_button_selector)
            page.wait_for_load_state("networkidle")
            print("[SUCCESS] Đã lưu cập nhật cài đặt chiến dịch thành công!")
            
            # Sau khi cập nhật xong, quay lại link saiyo_login ban đầu để kiểm tra và chụp màn hình
            print(f"Điều hướng quay lại saiyo login: {saiyo_url}")
            page.goto(saiyo_url, wait_until="networkidle")
            
            # Chụp ảnh màn hình làm minh chứng lưu trữ
            timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M")
            screenshot_name = f"success_screenshot_{timestamp}.png"
            
            # Tạo thư mục screenshots nếu chưa có
            Path("screenshots").mkdir(exist_ok=True)
            screenshot_path = os.path.join("screenshots", screenshot_name)
            
            print(f"Đang tiến hành chụp toàn bộ màn hình lưu tại: {screenshot_path}")
            page.screenshot(path=screenshot_path, full_page=True)
            print(f"[SUCCESS] Đã chụp ảnh và lưu trữ minh chứng thành công.")
            print("=" * 60)
            print("  TIẾN TRÌNH CHẠY AUTO HOÀN THÀNH THÀNH CÔNG MỸ MÃN!  ")
            print("=" * 60)
            
        except Exception as e:
            print(f"❌ LỖI NGHIÊM TRỌNG TRONG QUÁ TRÌNH CHẠY: {str(e)}", file=sys.stderr)
            # Chụp ảnh màn hình lỗi để dễ dàng debug lỗi phần tử
            try:
                Path("screenshots_error").mkdir(exist_ok=True)
                err_time = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
                err_path = f"screenshots_error/error_{err_time}.png"
                page.screenshot(path=err_path)
                print(f"[DEBUG] Đã lưu ảnh chụp lỗi tại: {err_path}")
            except:
                pass
        finally:
            print("[INFO] Đóng trình duyệt...")
            browser.close()

def main():
    print("==========================================================")
    print("    CHƯƠNG TRÌNH TỰ ĐỘNG HÓA CHIẾN DỊCH KYUJIN BOX        ")
    print("==========================================================")
    print(f"Cấu hình Email: {CONFIG['login_email']}")
    print(f"Chiến dịch mục tiêu: {CONFIG['campaign_target_name']}")
    print(f"Nhãn lọc tin: {CONFIG['kyujin_label'] or 'Không sử dụng'}")
    print(f"Chế độ hoạt động: {CONFIG['run_mode'].upper()}")
    
    if CONFIG["run_mode"] == "now":
        print("Đang khởi chạy lập tức...")
        run_campaign_automation()
    elif CONFIG["run_mode"] == "schedule":
        sched_time = CONFIG["schedule_time"]
        if not sched_time:
            print("❌ LỖI: Vui lòng cung cấp giờ chạy cụ thể (ví dụ '02:00')!")
            sys.exit(1)
            
        print(f"📅 Đã lập lịch chạy tự động hàng ngày vào lúc: {sched_time}")
        schedule.every().day.at(sched_time).do(run_campaign_automation)
        
        print("⏰ Đang duy trì dịch vụ ngầm để đợi đến giờ hẹn... (Nhấn Ctrl+C để hủy)")
        try:
            while True:
                schedule.run_pending()
                time.sleep(1)
        except KeyboardInterrupt:
            print("\\n⚠️ Đã thoát dịch vụ hẹn giờ.")

if __name__ == "__main__":
    main()
`;
}

export function generateSeleniumScript(config: AutomationConfig): string {
  const pwd = config.login_password || "VDZFm5c9PIGej876";
  const labelCheckLogic = config.kyujin_label
    ? `
        # --- BƯỚC 4: LỌC TIN TUYỂN DỤNG THEO 求人ラベル ---
        print("Bước 4: Xử lý bộ lọc 求人ラベル...")
        label_text = CONFIG["kyujin_label"]
        print(f"Tìm và tích chọn nhãn: '{label_text}'")
        
        # Tìm tất cả label.c-form--check__wrap chứa nhãn
        labels = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "label.c-form--check__wrap")))
        target_label_el = None
        for lbl in labels:
            if label_text in lbl.text:
                target_label_el = lbl
                break
                
        if target_label_el:
            checkbox = target_label_el.find_element(By.CSS_SELECTOR, "input[type='checkbox']")
            if not checkbox.is_selected():
                # Click trực tiếp lên label để tích chọn checkbox
                target_label_el.click()
                print(f"Đã tích chọn nhãn '{label_text}'")
            else:
                print(f"Nhãn '{label_text}' đã được chọn từ trước.")
        else:
            print(f"⚠️ Cảnh báo: Không tìm thấy phần tử nhãn '{label_text}' trên giao diện.")
            
        # Click nút 検索 (Tìm kiếm)
        print("Click nút Tìm kiếm (検索)...")
        search_btn = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button[data-btn='search']")))
        search_btn.click()
        time.sleep(3)  # Chờ 3s để kết quả lọc được tải lại`
    : `
        # --- BƯỚC 4: LỌC TIN TUYỂN DỤNG THEO 求人ラベル ---
        print("Bước 4: Không cấu hình kyujin_label. Tiến hành tìm kiếm trực tiếp...")
        # Click trực tiếp nút 検索 (Tìm kiếm)
        print("Click nút Tìm kiếm (検索)...")
        search_btn = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button[data-btn='search']")))
        search_btn.click()
        time.sleep(3)  # Chờ 3s để kết quả load`;

  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Kyujin Box Campaign Automator (Selenium Version)
Được phát sinh tự động từ Kyujin Box Campaign Automator Dashboard.
"""

import os
import sys
import time
import datetime
from pathlib import Path
import schedule  # Cài đặt: pip install schedule
from selenium import webdriver  # Cài đặt: pip install selenium
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager  # Cài đặt: pip install webdriver-manager

# --- CẤU HÌNH HỆ THỐNG (LẤY TỪ DASHBOARD) ---
CONFIG = {
    "login_email": "${config.login_email}",
    "login_password": "${pwd}",
    "saiyo_login_id": "${config.saiyo_login_id}",
    "campaign_target_name": "${config.campaign_target_name}",
    "kyujin_label": "${config.kyujin_label}",
    "schedule_time": "${config.schedule_time}",
    "run_mode": "${config.run_mode}"
}

def run_campaign_automation():
    current_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print("-" * 60)
    print(f"[{current_time}] BẮT ĐẦU CHẠY TIẾN TRÌNH TỰ ĐỘNG HÓA CAMPAIGN (SELENIUM)")
    print("-" * 60)
    
    # Cấu hình tùy chọn cho Chrome Driver
    options = webdriver.ChromeOptions()
    # options.add_argument("--headless") # Bật dòng này nếu muốn chạy ngầm không hiển thị trình duyệt
    options.add_argument("--window-size=1280,800")
    options.add_argument("--disable-gpu")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    
    # Khởi tạo Web Driver với ChromeDriverManager tự động tải Driver tương thích
    print("[INFO] Khởi tạo Chrome Web Driver...")
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)
    wait = WebDriverWait(driver, 15)  # Chờ thông minh tối đa 15 giây
    
    try:
        # --- BƯỚC 1: ĐĂNG NHẬP HỆ THỐNG CHÍNH ---
        print("Bước 1: Đang điều hướng đến trang đăng nhập chính...")
        driver.get("https://secure.kyujinbox.com/login")
        
        print(f"Nhập email: {CONFIG['login_email']}")
        email_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input#login_email")))
        email_input.clear()
        email_input.send_keys(CONFIG["login_email"])
        
        print("Nhập mật khẩu...")
        pass_input = driver.find_element(By.CSS_SELECTOR, "input#login_password")
        pass_input.clear()
        pass_input.send_keys(CONFIG["login_password"])
        
        print("Click nút Đăng nhập 'ログイン'...")
        login_btn = driver.find_element(By.CSS_SELECTOR, "button#BtnLogin")
        login_btn.click()
        
        # Chờ đăng nhập hoàn tất
        time.sleep(2)
        print("[SUCCESS] Đăng nhập hệ thống chính thành công!")
        
        # --- BƯỚC 2: ĐĂNG NHẬP THEO ĐƯỜNG LINK ID ĐƯỢC CUNG CẤP ---
        saiyo_url = f"https://saiyo.kyujinbox.com/ptr/saiyo_login/{CONFIG['saiyo_login_id']}"
        print(f"Bước 2: Điều hướng trực tiếp đến link Saiyo Login ID: {saiyo_url}")
        driver.get(saiyo_url)
        time.sleep(2)
        print("[SUCCESS] Đăng nhập thông qua token Saiyo ID hoàn tất.")
        
        # --- BƯỚC 3: TRUY CẬP DANH SÁCH CAMPAIGN VÀ TÌM KIẾM CAMPAIGN MỤC TIÊU ---
        print("Bước 3: Truy cập danh sách Chiến dịch (Campaign)...")
        driver.get("https://saiyo.kyujinbox.com/campaign_list")
        
        target_cp = CONFIG["campaign_target_name"]
        print(f"Đang tìm campaign mục tiêu có tên chứa: '{target_cp}'")
        
        # Chờ các thẻ a.cpName-link tải xong
        campaigns = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "a.cpName-link")))
        target_campaign = None
        for cp in campaigns:
            if target_cp in cp.text:
                target_campaign = cp
                break
                
        if target_campaign:
            print(f"Click vào Campaign mục tiêu: '{target_campaign.text}'")
            target_campaign.click()
            time.sleep(2)
            print("[SUCCESS] Đã vào trang chi tiết Campaign mục tiêu.")
        else:
            raise Exception(f"Không tìm thấy Campaign nào chứa cụm từ mục tiêu: '{target_cp}'")
        ${labelCheckLogic}
        
        # --- BƯỚC 5: THAO TÁC CHỌN TIN TUYỂN DỤNG VÀ CẬP NHẬT ---
        print("Bước 5: Thao tác chọn toàn bộ tin tuyển dụng...")
        
        # 1. Click Bỏ chọn tất cả (すべて外す)
        print("-> Click 'Bỏ chọn tất cả' (すべて外す) để reset trạng thái...")
        deselect_all = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button.p-cmpTergetJobs__deselect.s-campaignTarget__deselect[data-name='allRelease']")))
        deselect_all.click()
        time.sleep(1.5)  # Chờ 1.5s để UI phản hồi và xử lý logic client-side
        
        # 2. Click Chọn tất cả (すべて選択)
        print("-> Click 'Chọn tất cả' (すべて選択) để chọn toàn bộ tin...")
        select_all = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "button.p-cmpTergetJobs__select.s-campaignTarget__select[data-name='allCheck']")))
        select_all.click()
        time.sleep(1.5)
        
        # --- BƯỚC 6: XÁC NHẬN VÀ CHỤP MÀN HÌNH KẾT QUẢ ---
        print("Bước 6: Đọc số lượng tin đã chọn và lưu thay đổi...")
        
        # Đọc số lượng tin đã chọn hiển thị tại thẻ
        selected_num_el = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "p.p-cmpTergetJobs__selectedNum.s-campaignTarget__num[data-name='kyujinSelected'] span.s-campaignTarget__num__in")))
        print(f"==> SỐ LƯỢNG TIN ĐÃ CHỌN THÀNH CÔNG: {selected_num_el.text.strip()} tin")
        
        # Click nút Cập nhật cài đặt (設定を更新)
        print("Click nút 'Cập nhật cài đặt' (設定を更新)...")
        confirm_btn = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "#confirmModalButton")))
        confirm_btn.click()
        time.sleep(3)  # Chờ máy chủ xử lý lưu cài đặt
        print("[SUCCESS] Đã lưu cập nhật cài đặt chiến dịch thành công!")
        
        # Sau khi cập nhật xong, quay lại link saiyo_login ban đầu để kiểm tra và chụp màn hình
        print(f"Điều hướng quay lại saiyo login: {saiyo_url}")
        driver.get(saiyo_url)
        time.sleep(2)
        
        # Chụp ảnh màn hình làm minh chứng lưu trữ
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M")
        screenshot_name = f"success_screenshot_{timestamp}.png"
        
        # Tạo thư mục screenshots nếu chưa có
        Path("screenshots").mkdir(exist_ok=True)
        screenshot_path = os.path.join("screenshots", screenshot_name)
        
        print(f"Đang tiến hành chụp toàn bộ màn hình lưu tại: {screenshot_path}")
        driver.save_screenshot(screenshot_path)
        print(f"[SUCCESS] Đã chụp ảnh và lưu trữ minh chứng thành công.")
        print("=" * 60)
        print("  TIẾN TRÌNH CHẠY AUTO HOÀN THÀNH THÀNH CÔNG MỸ MÃN!  ")
        print("=" * 60)
        
    except Exception as e:
        print(f"❌ LỖI NGHIÊM TRỌNG TRONG QUÁ TRÌNH CHẠY: {str(e)}", file=sys.stderr)
        # Chụp ảnh màn hình lỗi để dễ dàng debug lỗi phần tử
        try:
            Path("screenshots_error").mkdir(exist_ok=True)
            err_time = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
            driver.save_screenshot(f"screenshots_error/error_{err_time}.png")
            print(f"[DEBUG] Đã lưu ảnh chụp lỗi tại: screenshots_error/error_{err_time}.png")
        except:
            pass
    finally:
        print("[INFO] Đóng trình duyệt...")
        driver.quit()

def main():
    print("==========================================================")
    print("    CHƯƠNG TRÌNH TỰ ĐỘNG HÓA CHIẾN DỊCH KYUJIN BOX        ")
    print("==========================================================")
    print(f"Cấu hình Email: {CONFIG['login_email']}")
    print(f"Chiến dịch mục tiêu: {CONFIG['campaign_target_name']}")
    print(f"Nhãn lọc tin: {CONFIG['kyujin_label'] or 'Không sử dụng'}")
    print(f"Chế độ hoạt động: {CONFIG['run_mode'].upper()}")
    
    if CONFIG["run_mode"] == "now":
        print("Đang khởi chạy lập tức...")
        run_campaign_automation()
    elif CONFIG["run_mode"] == "schedule":
        sched_time = CONFIG["schedule_time"]
        if not sched_time:
            print("❌ LỖI: Vui lòng cung cấp giờ chạy cụ thể (ví dụ '02:00')!")
            sys.exit(1)
            
        print(f"📅 Đã lập lịch chạy tự động hàng ngày vào lúc: {sched_time}")
        schedule.every().day.at(sched_time).do(run_campaign_automation)
        
        print("⏰ Đang duy trì dịch vụ ngầm để đợi đến giờ hẹn... (Nhấn Ctrl+C để hủy)")
        try:
            while True:
                schedule.run_pending()
                time.sleep(1)
        except KeyboardInterrupt:
            print("\\n⚠️ Đã thoát dịch vụ hẹn giờ.")

if __name__ == "__main__":
    main()
`;
}
