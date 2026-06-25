import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Square, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  Lock, 
  Unlock, 
  Clock, 
  Settings, 
  Terminal, 
  BookOpen, 
  Code, 
  AlertTriangle, 
  RefreshCw, 
  Sliders, 
  Calendar, 
  Hash, 
  User, 
  CheckSquare, 
  Camera, 
  Globe, 
  Search, 
  Plus, 
  Trash2,
  FileCode
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { AutomationConfig, LogEntry, ScriptType } from "./types";
import { generatePlaywrightScript, generateSeleniumScript } from "./codeGenerators";
import { SIMULATION_STEPS } from "./mockSimulationData";
import { setupGuideVi } from "./setupGuide";

export default function App() {
  // Config state
  const [config, setConfig] = useState<AutomationConfig>({
    login_email: "media@dym.jp",
    login_password: "VDZFm5c9PIGej876",
    saiyo_login_id: "5692-1933",
    campaign_target_name: "全",
    kyujin_label: "ORG",
    schedule_time: "02:00",
    run_mode: "now"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [selectedScriptType, setSelectedScriptType] = useState<ScriptType>("playwright");
  const [activeTab, setActiveTab] = useState<"code" | "simulator" | "guide" | "jobs">("code");
  const [copied, setCopied] = useState(false);

  // Simulator state
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [liveLogs, setLiveLogs] = useState<LogEntry[]>([]);
  const [simSpeed, setSimSpeed] = useState<number>(3000); // ms per step
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Real-time UTC clock and Local Clock
  const [currentTime, setCurrentTime] = useState(new Date());

  // Scheduled Jobs List (simulated)
  const [scheduledJobs, setScheduledJobs] = useState<Array<AutomationConfig & { id: string; lastRun?: string; nextRun: string; status: "active" | "paused" }>>([
    {
      id: "job-1",
      login_email: "media@dym.jp",
      login_password: "VDZFm5c9PIGej876",
      saiyo_login_id: "5692-1933",
      campaign_target_name: "全",
      kyujin_label: "ORG",
      schedule_time: "02:00",
      run_mode: "schedule",
      nextRun: "Hàng ngày lúc 02:00 AM",
      status: "active"
    },
    {
      id: "job-2",
      login_email: "tokyo@dym.jp",
      login_password: "••••••••••••",
      saiyo_login_id: "4820-9922",
      campaign_target_name: "東京エリア",
      kyujin_label: "FEED",
      schedule_time: "04:30",
      run_mode: "schedule",
      nextRun: "Hàng ngày lúc 04:30 AM",
      status: "active"
    }
  ]);

  // For adding a job to the scheduled list
  const addCurrentToSchedule = () => {
    const newJob: Array<AutomationConfig & { id: string; lastRun?: string; nextRun: string; status: "active" | "paused" }>[number] = {
      ...config,
      id: "job-" + Date.now(),
      nextRun: `Hàng ngày lúc ${config.schedule_time || "02:00"}`,
      status: "active"
    };
    setScheduledJobs([...scheduledJobs, newJob]);
    setActiveTab("jobs");
  };

  const deleteJob = (id: string) => {
    setScheduledJobs(scheduledJobs.filter(j => j.id !== id));
  };

  const toggleJobStatus = (id: string) => {
    setScheduledJobs(scheduledJobs.map(j => {
      if (j.id === id) {
        return { ...j, status: j.status === "active" ? "paused" : "active" };
      }
      return j;
    }));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update scroll to bottom in mock terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [liveLogs]);

  // Generate scripts dynamically
  const generatedCode = selectedScriptType === "playwright" 
    ? generatePlaywrightScript(config) 
    : generateSeleniumScript(config);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const element = document.createElement("a");
    const file = new Blob([generatedCode], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `campaign_automator_${config.campaign_target_name || "all"}_${selectedScriptType}.py`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Simulation runner
  const startSimulation = () => {
    setIsSimulating(true);
    setCurrentStep(0);
    setLiveLogs([]);
    setActiveTab("simulator");

    // Add initial log
    addLog("[SYSTEM] Khởi động trình mô phỏng quá trình tự động hóa...", "info");
  };

  const stopSimulation = () => {
    setIsSimulating(false);
    setCurrentStep(0);
    addLog("[SYSTEM] Trình mô phỏng đã dừng.", "warn");
  };

  const addLog = (message: string, type: "info" | "success" | "error" | "warn" = "info") => {
    const timeStr = new Date().toLocaleTimeString();
    setLiveLogs(prev => [...prev, { timestamp: timeStr, type, message }]);
  };

  // Run simulation timeline step-by-step
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (isSimulating) {
      const stepData = SIMULATION_STEPS[currentStep];
      if (stepData) {
        // Log all logs for this step sequentially
        let logDelay = 0;
        stepData.consoleLogs.forEach((log) => {
          timeoutId = setTimeout(() => {
            // Apply customization templates to simulation logs
            let customizedLog = log
              .replace("media@dym.jp", config.login_email)
              .replace("VDZFm5c9PIGej876", "••••••••")
              .replace("5692-1933", config.saiyo_login_id)
              .replace("'全'", `'${config.campaign_target_name}'`)
              .replace("'ORG'", `'${config.kyujin_label || "BỎ QUA"}'`);

            let logType: "info" | "success" | "error" | "warn" = "info";
            if (log.startsWith("[SUCCESS]")) {
              logType = "success";
              customizedLog = customizedLog.replace("[SUCCESS] ", "");
            } else if (log.startsWith("[INFO]")) {
              logType = "info";
              customizedLog = customizedLog.replace("[INFO] ", "");
            } else if (log.startsWith("==>")) {
              logType = "success";
            } else if (log.startsWith("❌")) {
              logType = "error";
            }

            addLog(customizedLog, logType);
          }, logDelay);
          logDelay += 400; // stagger logs within a step
        });

        // Setup timer to go to next step
        timeoutId = setTimeout(() => {
          if (currentStep < SIMULATION_STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
          } else {
            setIsSimulating(false);
            addLog("[SYSTEM] Hoàn thành toàn bộ quy trình mô phỏng kịch bản thành công!", "success");
          }
        }, simSpeed);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [isSimulating, currentStep]);

  return (
    <div className="min-h-screen bg-luxury-bg text-zinc-300 flex flex-col font-sans selection:bg-gold-500/20 selection:text-gold-200">
      
      {/* HEADER BAR */}
      <header className="border-b border-luxury-border bg-luxury-card/90 backdrop-blur-md px-6 py-4 sticky top-0 z-50 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-gold-600 via-gold-500 to-amber-400 p-2.5 rounded-xl shadow-lg shadow-gold-500/10">
            <Settings className="w-6 h-6 text-black animate-[spin_10s_linear_infinite]" id="app-icon" />
          </div>
          <div>
            <h1 className="text-xl font-serif tracking-wider text-white flex items-center gap-2">
              Kyujin Box Campaign Automator
              <span className="text-[10px] bg-gold-500/10 text-gold-400 font-mono px-2 py-0.5 rounded-full border border-gold-500/20 tracking-wider">
                v1.2.0-Python
              </span>
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5 tracking-wide">
              Cấu hình, lập lịch & tạo kịch bản tự động hóa chiến dịch (Playwright & Selenium)
            </p>
          </div>
        </div>

        {/* TIME STAMPS */}
        <div className="flex items-center gap-4 bg-luxury-bg px-4 py-2 rounded-xl border border-luxury-border shadow-inner">
          <div className="text-right">
            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Hệ Thống (ICT)</p>
            <p className="text-sm font-mono font-semibold text-gold-400 tracking-wider">
              {currentTime.toLocaleTimeString("vi-VN", { hour12: false })}
            </p>
          </div>
          <div className="h-8 w-[1px] bg-luxury-border"></div>
          <div>
            <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Ngày Hiện Tại</p>
            <p className="text-xs font-mono font-medium text-zinc-400">
              {currentTime.toISOString().split("T")[0]}
            </p>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: CONFIGURATION PANEL (4 COLS) */}
        <div className="lg:col-span-4 flex flex-col gap-6" id="panel-config">
          <div className="bg-luxury-card border border-luxury-border rounded-2xl p-5 flex flex-col gap-5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold-500/3 blur-2xl rounded-full"></div>
            
            <div className="flex items-center gap-2 border-b border-luxury-border pb-3">
              <Sliders className="w-5 h-5 text-gold-500" />
              <h2 className="font-serif tracking-wide font-medium text-white">Cấu hình tham số</h2>
            </div>

            {/* FORM FIELDS */}
            <div className="flex flex-col gap-4">
              {/* Login Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gold-500/60" />
                  Email Đăng Nhập <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  value={config.login_email}
                  onChange={(e) => setConfig({ ...config, login_email: e.target.value })}
                  className="w-full bg-luxury-bg border border-luxury-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all font-mono"
                  placeholder="media@dym.jp"
                  id="input-email"
                />
              </div>

              {/* Login Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-gold-500/60" />
                  Mật Khẩu <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={config.login_password}
                    onChange={(e) => setConfig({ ...config, login_password: e.target.value })}
                    className="w-full bg-luxury-bg border border-luxury-border rounded-lg pl-3 pr-10 py-2 text-sm text-zinc-200 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all font-mono"
                    placeholder="Nhập mật khẩu..."
                    id="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1"
                  >
                    {showPassword ? <Unlock className="w-4 h-4 text-gold-400" /> : <Lock className="w-4 h-4 text-zinc-500" />}
                  </button>
                </div>
              </div>

              {/* Saiyo Login ID */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400 font-medium flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-gold-500/60" />
                    ID Saiyo Login <span className="text-rose-400">*</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">5692-1933</span>
                </label>
                <input
                  type="text"
                  value={config.saiyo_login_id}
                  onChange={(e) => setConfig({ ...config, saiyo_login_id: e.target.value })}
                  className="w-full bg-luxury-bg border border-luxury-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all font-mono"
                  placeholder="5692-1933"
                  id="input-saiyo-id"
                />
              </div>

              {/* Campaign Target Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-gold-500/60" />
                  Tên Campaign Mục Tiêu <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={config.campaign_target_name}
                  onChange={(e) => setConfig({ ...config, campaign_target_name: e.target.value })}
                  className="w-full bg-luxury-bg border border-luxury-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all"
                  placeholder="全 (ví dụ: Toàn bộ)"
                  id="input-campaign-target"
                />
              </div>

              {/* Kyujin Label (Optional) */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-zinc-400 font-medium flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-gold-500/60" />
                    Nhãn Lọc (求人ラベル)
                  </span>
                  <span className="text-[10px] text-zinc-500 italic">Không bắt buộc</span>
                </label>
                <input
                  type="text"
                  value={config.kyujin_label}
                  onChange={(e) => setConfig({ ...config, kyujin_label: e.target.value })}
                  className="w-full bg-luxury-bg border border-luxury-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all font-mono"
                  placeholder="ORG (Ví dụ: ORG, FEED hoặc để trống)"
                  id="input-label"
                />
                <p className="text-[10px] text-zinc-500 mt-0.5 leading-normal">
                  * Nếu điền, kịch bản tự động sẽ tích lọc theo nhãn này. Nếu trống, script tìm kiếm trực tiếp.
                </p>
              </div>

              {/* Run Mode Selection */}
              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gold-500/60" />
                  Chế độ hoạt động
                </label>
                <div className="grid grid-cols-2 gap-2 bg-luxury-bg p-1 rounded-lg border border-luxury-border">
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, run_mode: "now" })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                      config.run_mode === "now"
                        ? "bg-gold-500 text-black font-semibold shadow-md shadow-gold-500/10"
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-luxury-card"
                    }`}
                    id="btn-mode-now"
                  >
                    Chạy ngay (Now)
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, run_mode: "schedule" })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                      config.run_mode === "schedule"
                        ? "bg-gold-500 text-black font-semibold shadow-md shadow-gold-500/10"
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-luxury-card"
                    }`}
                    id="btn-mode-schedule"
                  >
                    Hẹn giờ (Schedule)
                  </button>
                </div>
              </div>

              {/* Schedule Time Input (Only if schedule mode) */}
              <AnimatePresence initial={false}>
                {config.run_mode === "schedule" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-1.5 pt-2">
                      <label className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-400" />
                        Khung giờ chạy mỗi ngày
                      </label>
                      <input
                        type="time"
                        value={config.schedule_time}
                        onChange={(e) => setConfig({ ...config, schedule_time: e.target.value })}
                        className="w-full bg-luxury-bg border border-luxury-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 transition-all font-mono"
                        id="input-schedule-time"
                      />
                      <p className="text-[10px] text-gold-400/90 leading-normal flex items-start gap-1 mt-1 bg-gold-500/5 p-3 rounded-lg border border-gold-500/20">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-gold-500" />
                        <span>Kịch bản Python sử dụng thư viện `schedule` chạy vòng lặp ngầm và sẽ tự động trigger vào đúng <strong>{config.schedule_time} AM/PM</strong> hàng ngày.</span>
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-luxury-border">
             <button
                type="button"
                onClick={startSimulation}
                disabled={isSimulating}
                className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isSimulating
                    ? "bg-gold-500/10 text-gold-400 border border-gold-500/20 cursor-not-allowed"
                    : "bg-gradient-to-r from-gold-600 to-amber-500 hover:from-gold-500 hover:to-amber-400 text-black shadow-lg shadow-gold-500/10"
                }`}
                id="btn-simulate"
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Đang mô phỏng...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Chạy thử mô phỏng (Live)
                  </>
                )}
              </button>

              {config.run_mode === "schedule" && (
                <button
                  type="button"
                  onClick={addCurrentToSchedule}
                  className="w-full py-2 bg-luxury-panel hover:bg-luxury-border-bright text-zinc-300 font-semibold text-xs rounded-xl border border-luxury-border hover:border-zinc-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  id="btn-add-schedule"
                >
                  <Plus className="w-4 h-4" />
                  Lưu vào lịch giám sát
                </button>
              )}
            </div>
          </div>

          {/* SIMULATION CONTROLLER (Only visible when simulating) */}
          {isSimulating && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-luxury-card border border-luxury-border rounded-2xl p-4 flex flex-col gap-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">Bảng điều khiển chạy</span>
                <span className="text-[10px] bg-gold-500/20 text-gold-300 px-2 py-0.5 rounded-full border border-gold-500/10 font-mono">
                  Bước {currentStep + 1}/{SIMULATION_STEPS.length}
                </span>
              </div>
              
              <div className="w-full bg-luxury-bg h-1.5 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-gold-500 h-full shadow-[0_0_8px_rgba(193,123,53,0.5)]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${((currentStep + 1) / SIMULATION_STEPS.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Speed control */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-zinc-500">Tốc độ mô phỏng:</span>
                <select
                  value={simSpeed}
                  onChange={(e) => setSimSpeed(Number(e.target.value))}
                  className="bg-luxury-bg border border-luxury-border text-zinc-300 rounded px-1.5 py-0.5 font-mono text-xs focus:outline-none"
                >
                  <option value={1500}>Nhanh (1.5s)</option>
                  <option value={3000}>Bình thường (3s)</option>
                  <option value={5000}>Chậm (5s)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={stopSimulation}
                className="w-full mt-1 py-1.5 bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 text-xs font-semibold rounded-lg border border-rose-900/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                id="btn-stop-simulate"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Dừng mô phỏng kịch bản
              </button>
            </motion.div>
          )}

          {/* PERSISTENCE INFO BADGE */}
          <div className="bg-luxury-panel border border-luxury-border rounded-2xl p-4 text-xs text-zinc-400 leading-normal flex items-start gap-3 shadow-md">
            <CheckSquare className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-zinc-300 font-serif">Tính bảo mật của cấu hình</p>
              <p className="mt-1">
                Các tham số đăng nhập nhạy cảm (Email, Mật khẩu) chỉ được lưu trực tiếp trong bộ nhớ cục bộ để phát sinh kịch bản Python. Không có dữ liệu nào được chuyển lên đám mây ngoài ý muốn của bạn.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CORE WORKSPACE (8 COLS) */}
        <div className="lg:col-span-8 flex flex-col gap-6" id="panel-workspace">
          
          {/* WORKSPACE NAVIGATION TABS */}
          <div className="flex border border-luxury-border bg-luxury-card p-1.5 rounded-xl gap-1.5 shadow-lg">
            <button
              onClick={() => setActiveTab("code")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "code"
                  ? "bg-luxury-panel text-white shadow-inner border border-luxury-border-bright"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-luxury-bg"
              }`}
              id="tab-code"
            >
              <Code className="w-4 h-4 text-gold-400" />
              Mã nguồn Python
            </button>
            
            <button
              onClick={() => setActiveTab("simulator")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "simulator"
                  ? "bg-luxury-panel text-white shadow-inner border border-luxury-border-bright"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-luxury-bg"
              }`}
              id="tab-simulator"
            >
              <Terminal className="w-4 h-4 text-gold-400" />
              Trình mô phỏng live
              {isSimulating && (
                <span className="w-2 h-2 bg-gold-400 rounded-full animate-ping"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("jobs")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "jobs"
                  ? "bg-luxury-panel text-white shadow-inner border border-luxury-border-bright"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-luxury-bg"
              }`}
              id="tab-jobs"
            >
              <Calendar className="w-4 h-4 text-gold-400" />
              Giám sát lịch hẹn
              <span className="bg-luxury-bg text-zinc-400 text-[10px] font-mono px-1.5 py-0.5 rounded-full border border-luxury-border">
                {scheduledJobs.length}
              </span>
            </button>
            
            <button
              onClick={() => setActiveTab("guide")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "guide"
                  ? "bg-luxury-panel text-white shadow-inner border border-luxury-border-bright"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-luxury-bg"
              }`}
              id="tab-guide"
            >
              <BookOpen className="w-4 h-4 text-gold-400" />
              Hướng dẫn
            </button>
          </div>

          {/* ACTIVE TAB WINDOWS */}
          <div className="flex-1 min-h-[500px]">
            
            {/* TAB 1: CODE GENERATOR AND VIEW */}
            {activeTab === "code" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-luxury-card border border-luxury-border rounded-2xl flex flex-col h-full overflow-hidden shadow-2xl"
              >
                {/* Code Window Header */}
                <div className="border-b border-luxury-border bg-luxury-card/60 px-5 py-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {/* Playwright vs Selenium toggle */}
                    <div className="bg-luxury-bg p-1 rounded-lg border border-luxury-border flex">
                      <button
                        onClick={() => setSelectedScriptType("playwright")}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                          selectedScriptType === "playwright"
                            ? "bg-gold-500 text-black"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                        id="btn-select-playwright"
                      >
                        Playwright Python (Khuyên dùng)
                      </button>
                      <button
                        onClick={() => setSelectedScriptType("selenium")}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                          selectedScriptType === "selenium"
                            ? "bg-gold-500 text-black"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                        id="btn-select-selenium"
                      >
                        Selenium Python
                      </button>
                    </div>
                  </div>

                  {/* Actions: Copy & Download */}
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="flex items-center gap-1.5 bg-luxury-panel hover:bg-luxury-border-bright text-zinc-300 text-xs font-semibold py-1.5 px-3 rounded-lg border border-luxury-border hover:border-zinc-700 transition-all active:scale-95 cursor-pointer"
                      id="btn-copy-code"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-gold-400" />
                          Đã copy!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-gold-500/80" />
                          Sao chép mã
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadCode}
                      className="flex items-center gap-1.5 bg-gradient-to-r from-gold-600 to-amber-500 hover:from-gold-500 hover:to-amber-400 text-black text-xs font-bold py-1.5 px-3 rounded-lg shadow-md transition-all active:scale-95 cursor-pointer"
                      id="btn-download-code"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Tải file .py
                    </button>
                  </div>
                </div>

                {/* Code Block Container */}
                <div className="relative flex-1 bg-luxury-bg font-mono text-xs overflow-auto max-h-[600px] border-b border-luxury-border">
                  <div className="absolute top-4 left-4 text-zinc-700 select-none text-right pr-4 border-r border-luxury-border w-10">
                    {generatedCode.split("\n").map((_, i) => (
                      <div key={i} className="h-[18px]">{i + 1}</div>
                    ))}
                  </div>
                  <pre className="pl-16 pr-6 py-4 text-zinc-300 leading-[18px] overflow-x-auto whitespace-pre">
                    <code>{generatedCode}</code>
                  </pre>
                </div>

                {/* Footer Script info */}
                <div className="bg-luxury-panel/40 p-4 border-t border-luxury-border flex items-center justify-between text-xs text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-gold-500/60" />
                    Định dạng: <span className="font-mono text-zinc-400">UTF-8 Python 3</span>
                  </span>
                  <span className="text-gold-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer" onClick={() => setActiveTab("guide")}>
                    Xem cách cài đặt thư viện phụ thuộc →
                  </span>
                </div>
              </motion.div>
            )}

            {/* TAB 2: LIVE VISUAL SIMULATION & TERMINAL */}
            {activeTab === "simulator" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-5 h-full"
              >
                {/* LEFT INNER PANEL: MOCK BROWSER SCREEN (7 COLS) */}
                <div className="md:col-span-7 bg-luxury-card border border-luxury-border rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                  {/* Browser top-bar */}
                  <div className="bg-luxury-bg border-b border-luxury-border px-4 py-2.5 flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    </div>
                    
                    {/* Mock address bar */}
                    <div className="flex-1 bg-luxury-card rounded-md px-3 py-1 border border-luxury-border flex items-center justify-between text-xs font-mono text-zinc-400 select-none overflow-hidden mx-4">
                      <span className="truncate">
                        {isSimulating ? SIMULATION_STEPS[currentStep].url : "https://secure.kyujinbox.com/login"}
                      </span>
                      <RefreshCw className={`w-3.5 h-3.5 text-zinc-500 shrink-0 ${isSimulating ? "animate-spin" : ""}`} />
                    </div>
                  </div>

                  {/* Browser viewport simulation area */}
                  <div className="flex-1 min-h-[350px] bg-luxury-bg p-4 flex flex-col justify-center items-center relative overflow-hidden">
                    
                    {/* Not simulating splash */}
                    {!isSimulating && (
                      <div className="text-center p-6 max-w-sm flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400 border border-gold-500/20 mb-2">
                          <Globe className="w-8 h-8 animate-[pulse_2s_infinite]" />
                        </div>
                        <h3 className="font-semibold text-zinc-200 font-serif">Bắt đầu Trình Mô Phỏng</h3>
                        <p className="text-xs text-zinc-400 leading-normal">
                          Bấm nút <strong>"Chạy thử mô phỏng"</strong> bên trái để khởi chạy tiến trình tự động hóa đồ họa từng bước trực tiếp trên trình duyệt ảo này.
                        </p>
                        <button
                          type="button"
                          onClick={startSimulation}
                          className="mt-2 bg-gold-500 hover:bg-gold-400 text-black text-xs font-semibold py-1.5 px-4 rounded-lg shadow-md transition-all cursor-pointer"
                        >
                          Chạy mô phỏng ngay
                        </button>
                      </div>
                    )}

                    {/* Active simulation view steps */}
                    {isSimulating && (
                      <div className="w-full h-full flex flex-col">
                        
                        {/* Step Title indicator in visualizer */}
                        <div className="bg-gold-500/10 border border-gold-500/20 rounded-lg p-3 mb-4 text-center shadow-inner">
                          <p className="text-xs font-semibold text-gold-400 font-serif">
                            {SIMULATION_STEPS[currentStep].title}
                          </p>
                          <p className="text-[11px] text-zinc-300 mt-0.5">
                            {SIMULATION_STEPS[currentStep].statusText}
                          </p>
                        </div>

                        {/* MOCK PAGE STYLED CONTAINER */}
                        <div className="flex-1 bg-luxury-card border border-luxury-border rounded-xl p-4 flex flex-col shadow-inner justify-between relative min-h-[220px]">
                          
                          {/* Inner Screen Header mock */}
                          <div className="border-b border-luxury-border pb-2 flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                            <span className="text-gold-400 font-serif font-semibold">求人ボックス 採用ボード</span>
                            <span>ID: {config.saiyo_login_id}</span>
                          </div>

                          {/* -------------------- STEP 1 VIEW -------------------- */}
                          {currentStep === 0 && (
                            <div className="my-auto py-3 max-w-[240px] mx-auto w-full flex flex-col gap-3">
                              <p className="text-center text-xs font-semibold text-zinc-300">ログイン (Đăng nhập)</p>
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[9px] text-zinc-500 font-mono">Email</span>
                                <div className="bg-luxury-bg border border-luxury-border rounded px-2 py-1 text-xs text-gold-400 font-mono overflow-hidden truncate">
                                  {config.login_email}
                                </div>
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[9px] text-zinc-500 font-mono">Password</span>
                                <div className="bg-luxury-bg border border-luxury-border rounded px-2 py-1 text-xs text-zinc-600 font-mono">
                                  ••••••••••••••••
                                </div>
                              </div>
                              <button className="bg-gold-500 text-black rounded text-xs py-1.5 font-bold shadow-md flex items-center justify-center gap-1 relative overflow-hidden">
                                <span className="absolute right-4 w-4 h-4 rounded-full bg-white/20 animate-ping"></span>
                                ログイン (Đăng nhập)
                              </button>
                            </div>
                          )}

                          {/* -------------------- STEP 2 VIEW -------------------- */}
                          {currentStep === 1 && (
                            <div className="my-auto text-center py-4 flex flex-col items-center gap-3">
                              <div className="w-10 h-10 border-2 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
                              <div>
                                <p className="text-xs font-semibold text-zinc-300">Tự động uỷ quyền tài khoản...</p>
                                <p className="text-[10px] text-zinc-500 font-mono mt-1">Token ID: {config.saiyo_login_id}</p>
                              </div>
                            </div>
                          )}

                          {/* -------------------- STEP 3 VIEW -------------------- */}
                          {currentStep === 2 && (
                            <div className="my-auto flex flex-col gap-2.5">
                              <p className="text-xs font-semibold text-zinc-300 font-serif">キャンペーン一覧 (Danh sách Campaign)</p>
                              
                              <div className="flex flex-col gap-2">
                                <div className="bg-luxury-bg p-2 rounded border border-luxury-border flex justify-between items-center text-xs">
                                  <span className="text-zinc-500 text-[10px]">ID: CP-103</span>
                                  <span className="font-semibold text-zinc-400">Hokkaido Area (北海道)</span>
                                  <span className="text-[10px] bg-luxury-panel px-1.5 rounded text-zinc-600">Chờ thiết lập</span>
                                </div>

                                <div className="bg-gold-500/10 p-2.5 rounded border border-gold-500/30 flex justify-between items-center text-xs relative overflow-hidden animate-pulse">
                                  <span className="text-gold-400 text-[10px] font-mono">ID: CP-905</span>
                                  <span className="font-bold text-zinc-100 flex items-center gap-1">
                                    🎯 {config.campaign_target_name}
                                  </span>
                                  <span className="text-[10px] bg-gold-500/20 px-1.5 rounded text-gold-300 font-semibold">
                                    CLICKING
                                  </span>
                                </div>

                                <div className="bg-luxury-bg p-2 rounded border border-luxury-border flex justify-between items-center text-xs">
                                  <span className="text-zinc-500 text-[10px]">ID: CP-120</span>
                                  <span className="font-semibold text-zinc-400">Kanto Area Campaign</span>
                                  <span className="text-[10px] bg-luxury-panel px-1.5 rounded text-zinc-600">Đã kích hoạt</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* -------------------- STEP 4 VIEW -------------------- */}
                          {currentStep === 3 && (
                            <div className="my-auto flex flex-col gap-2">
                              <p className="text-xs font-semibold text-zinc-300 font-serif">
                                詳細設定: [{config.campaign_target_name}]
                              </p>
                              
                              <div className="bg-luxury-bg p-3 rounded-lg border border-luxury-border flex flex-col gap-2.5">
                                <span className="text-[10px] text-zinc-500 uppercase font-semibold">求人ラベル (Nhãn bộ lọc tin)</span>
                                
                                <div className="grid grid-cols-3 gap-2 text-xs">
                                  <label className="flex items-center gap-1.5 p-1.5 rounded bg-luxury-panel/60 text-zinc-500">
                                    <input type="checkbox" disabled />
                                    <span>DIRECT</span>
                                  </label>

                                  <label className="flex items-center gap-1.5 p-1.5 rounded bg-gold-500/10 text-gold-400 border border-gold-500/30 font-bold animate-pulse">
                                    <input type="checkbox" checked readOnly className="accent-gold-500" />
                                    <span>{config.kyujin_label || "BỎ QUA"}</span>
                                  </label>

                                  <label className="flex items-center gap-1.5 p-1.5 rounded bg-luxury-panel/60 text-zinc-500">
                                    <input type="checkbox" disabled />
                                    <span>FEED</span>
                                  </label>
                                </div>
                              </div>

                              <button className="bg-gold-500 hover:bg-gold-400 text-black font-semibold text-xs py-1.5 px-4 rounded-md shadow self-end flex items-center gap-1">
                                <Search className="w-3.5 h-3.5" />
                                検索 (Tìm kiếm)
                              </button>
                            </div>
                          )}

                          {/* -------------------- STEP 5 VIEW -------------------- */}
                          {currentStep === 4 && (
                            <div className="my-auto flex flex-col gap-3">
                              <div className="flex justify-between items-center">
                                <p className="text-xs font-semibold text-zinc-300 font-serif">
                                  Chọn danh sách tin tuyển dụng
                                </p>
                                <span className="text-[10px] text-zinc-400 font-mono bg-luxury-bg px-1.5 py-0.5 rounded border border-luxury-border">
                                  Bộ lọc: {config.kyujin_label || "Tất cả"}
                                </span>
                              </div>

                              {/* Operation Row */}
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <button className="bg-luxury-panel border border-luxury-border hover:bg-luxury-border-bright text-zinc-300 py-1.5 rounded font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer">
                                  <span>すべて外す</span>
                                  <span className="text-[8px] bg-luxury-bg px-1 rounded text-rose-400 font-mono">Deselect All</span>
                                </button>
                                <button className="bg-gold-500/10 border border-gold-500/30 text-gold-300 py-1.5 rounded font-bold text-[10px] flex items-center justify-center gap-1 animate-pulse cursor-pointer">
                                  <span>すべて選択</span>
                                  <span className="text-[8px] bg-gold-500/30 px-1 rounded text-gold-300 font-mono">Select All</span>
                                </button>
                              </div>

                              {/* Simple Mock job entries */}
                              <div className="flex flex-col gap-1 text-[10px] text-zinc-400 font-mono">
                                <div className="bg-luxury-bg p-1.5 rounded flex justify-between items-center border border-luxury-border/55">
                                  <span className="text-gold-400 font-medium">[✓] Kyujin 14838-東京 IT Web Designer</span>
                                  <span className="bg-luxury-panel px-1 text-[9px] text-zinc-500">{config.kyujin_label || "No Label"}</span>
                                </div>
                                <div className="bg-luxury-bg p-1.5 rounded flex justify-between items-center border border-luxury-border/55">
                                  <span className="text-gold-400 font-medium">[✓] Kyujin 59322-大阪 System Admin</span>
                                  <span className="bg-luxury-panel px-1 text-[9px] text-zinc-500">{config.kyujin_label || "No Label"}</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* -------------------- STEP 6 VIEW -------------------- */}
                          {currentStep === 5 && (
                            <div className="my-auto flex flex-col gap-3 text-center">
                              <div>
                                <p className="text-[10px] text-zinc-400">Đọc số lượng tin đã lọc và tích chọn:</p>
                                <p className="text-2xl font-bold font-mono text-gold-400 mt-1 flex items-center justify-center gap-1.5 shadow-[0_0_8px_rgba(193,123,53,0.3)]">
                                  <span>545</span>
                                  <span className="text-xs font-normal text-zinc-400 font-sans">tin tuyển dụng</span>
                                </p>
                              </div>

                              <div className="bg-luxury-bg p-2.5 rounded-lg border border-luxury-border max-w-[220px] mx-auto w-full">
                                <p className="text-[9px] text-zinc-500">Mô phỏng Click phần tử:</p>
                                <button className="w-full mt-1.5 bg-gold-500 text-black font-bold text-xs py-1.5 px-3 rounded shadow animate-bounce">
                                  設定を更新 (Cập nhật cài đặt)
                                </button>
                              </div>
                            </div>
                          )}

                          {/* -------------------- STEP 7 VIEW -------------------- */}
                          {currentStep === 6 && (
                            <div className="my-auto flex flex-col gap-2 text-center items-center">
                              <div className="bg-gold-500/20 text-gold-300 p-2 rounded-full border border-gold-500/30 mb-1">
                                <Camera className="w-6 h-6 animate-[bounce_1s_infinite]" />
                              </div>
                              <p className="text-xs font-semibold text-zinc-300 font-serif">Đã chụp và lưu trữ màn hình thành công!</p>
                              <div className="bg-luxury-bg px-3 py-1.5 rounded border border-luxury-border text-[10px] font-mono text-gold-400 max-w-sm">
                                screenshots/success_screenshot_20260625_1125.png
                              </div>
                              <div className="text-[9px] text-zinc-500 mt-1">
                                Ảnh chụp màn hình toàn trang (Full page screenshot) đã được lưu thành công.
                              </div>
                            </div>
                          )}

                          {/* Screen Footer mock */}
                          <div className="border-t border-luxury-border pt-1.5 text-[9px] text-zinc-500 flex justify-between select-none">
                            <span>KyujinBox s-campaign-v1</span>
                            <span>Trạng thái: Hoạt động</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT INNER PANEL: LIVE CONSOLE TERMINAL LOGS (5 COLS) */}
                <div className="md:col-span-5 flex flex-col bg-luxury-card border border-luxury-border rounded-2xl overflow-hidden shadow-2xl">
                  {/* Console header */}
                  <div className="bg-luxury-bg px-4 py-3 border-b border-luxury-border flex items-center justify-between select-none">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-gold-400" />
                      <span className="text-xs font-mono font-bold text-zinc-300">terminal@python-sandbox</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLiveLogs([])}
                      className="text-[10px] text-zinc-500 hover:text-zinc-300 font-mono uppercase tracking-wider hover:underline cursor-pointer"
                    >
                      Clear Logs
                    </button>
                  </div>

                  {/* Log console container */}
                  <div className="flex-1 bg-black p-4 font-mono text-xs overflow-auto max-h-[350px] md:max-h-[none] h-[350px] md:h-0 flex flex-col gap-1.5">
                    {liveLogs.length === 0 ? (
                      <p className="text-zinc-600 italic select-none font-sans">Không có log nào. Chạy mô phỏng để nhận log kịch bản...</p>
                    ) : (
                      liveLogs.map((log, index) => {
                        let textClass = "text-zinc-300";
                        if (log.type === "success") textClass = "text-gold-400 font-semibold";
                        if (log.type === "error") textClass = "text-rose-400 font-bold";
                        if (log.type === "warn") textClass = "text-gold-500";
                        
                        return (
                          <div key={index} className="flex gap-2 items-start leading-relaxed border-b border-luxury-bg pb-0.5">
                            <span className="text-zinc-600 select-none text-[10px]">{log.timestamp}</span>
                            <span className={textClass}>{log.message}</span>
                          </div>
                        );
                      })
                    )}
                    <div ref={terminalEndRef} />
                  </div>

                  {/* Terminal footer info */}
                  <div className="bg-luxury-bg p-3 border-t border-luxury-border text-[10px] font-mono text-zinc-500 flex justify-between items-center">
                    <span>Mô phỏng Python v3.11</span>
                    <span>Hàng đợi: Sẵn sàng</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: JOBS MANAGER */}
            {activeTab === "jobs" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-luxury-card border border-luxury-border rounded-2xl p-5 flex flex-col gap-5 shadow-2xl h-full"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-luxury-border pb-4">
                  <div>
                    <h3 className="font-bold text-zinc-100 text-lg flex items-center gap-2 font-serif">
                      <Calendar className="w-5 h-5 text-gold-400" />
                      Danh sách Lập Lịch Tự Động
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Giám sát trạng thái hoạt động ngầm của các kịch bản tự động hóa chiến dịch của bạn.
                    </p>
                  </div>
                  <div className="bg-gold-500/10 text-gold-300 border border-gold-500/20 rounded-lg px-3 py-1.5 text-xs font-bold">
                    Tổng số tác vụ: <strong>{scheduledJobs.length}</strong>
                  </div>
                </div>

                {/* JOBS GRID */}
                {scheduledJobs.length === 0 ? (
                  <div className="text-center py-12 flex flex-col items-center gap-2">
                    <Calendar className="w-12 h-12 text-zinc-700" />
                    <p className="text-sm font-semibold text-zinc-400 font-serif">Không có kịch bản hẹn giờ nào được lưu</p>
                    <p className="text-xs text-zinc-500 max-w-sm">
                      Chọn chế độ "Hẹn giờ" ở mục cấu hình tham số, điền giờ chạy và ấn nút "Lưu vào lịch giám sát".
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {scheduledJobs.map((job) => (
                      <div 
                        key={job.id}
                        className={`p-4 rounded-xl border transition-all flex flex-col gap-3.5 relative overflow-hidden ${
                          job.status === "active" 
                            ? "border-gold-500/30 bg-gold-500/5 shadow-lg shadow-gold-500/5" 
                            : "border-luxury-border bg-luxury-panel"
                        }`}
                      >
                        {/* Status badge */}
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5 font-serif">
                              🎯 Campaign: <span className="text-gold-400 font-semibold">{job.campaign_target_name}</span>
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">ID: {job.saiyo_login_id}</span>
                          </div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            job.status === "active" 
                              ? "bg-gold-500/10 text-gold-400 border-gold-500/20" 
                              : "bg-luxury-bg text-zinc-500 border-luxury-border"
                          }`}>
                            {job.status === "active" ? "● Hoạt động" : "Tạm dừng"}
                          </span>
                        </div>

                        {/* Config meta summary */}
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1 bg-luxury-bg/60 p-2.5 rounded text-[11px] text-zinc-400 font-mono border border-luxury-border">
                          <div>Email: <span className="text-zinc-300">{job.login_email}</span></div>
                          <div>Nhãn lọc: <span className="text-zinc-300">{job.kyujin_label || "Trống"}</span></div>
                          <div className="col-span-2 text-gold-400 font-semibold mt-1 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-gold-500" /> Chạy vào: <span className="font-bold">{job.schedule_time}</span> hàng ngày
                          </div>
                        </div>

                        {/* Actions line */}
                        <div className="flex justify-between items-center mt-1 border-t border-luxury-border pt-3 text-xs">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setConfig({
                                  login_email: job.login_email,
                                  login_password: job.login_password || "",
                                  saiyo_login_id: job.saiyo_login_id,
                                  campaign_target_name: job.campaign_target_name,
                                  kyujin_label: job.kyujin_label,
                                  schedule_time: job.schedule_time,
                                  run_mode: "schedule"
                                });
                                addLog(`[SYSTEM] Đã tải lại cấu hình cho Campaign '${job.campaign_target_name}' vào trình thiết lập.`, "info");
                              }}
                              className="text-gold-400 hover:text-gold-300 font-semibold cursor-pointer"
                            >
                              Tải cấu hình
                            </button>
                            <span className="text-zinc-700">|</span>
                            <button
                              onClick={() => toggleJobStatus(job.id)}
                              className="text-zinc-400 hover:text-zinc-300 font-medium cursor-pointer"
                            >
                              {job.status === "active" ? "Tạm ngắt" : "Kích hoạt"}
                            </button>
                          </div>
                          
                          <button
                            onClick={() => deleteJob(job.id)}
                            className="text-zinc-500 hover:text-rose-400 p-1 rounded transition-all cursor-pointer"
                            title="Xóa tác vụ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 4: MANUAL GUIDE */}
            {activeTab === "guide" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-luxury-card border border-luxury-border rounded-2xl p-6 shadow-2xl h-full overflow-auto max-h-[600px] prose prose-invert max-w-none text-zinc-300"
              >
                {/* Visual markdown styling wrapper */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-luxury-border pb-3 mb-2">
                    <BookOpen className="w-6 h-6 text-gold-400" />
                    <h2 className="text-lg font-bold text-zinc-100 font-serif">Hướng dẫn triển khai kịch bản Python chi tiết</h2>
                  </div>
                  
                  {/* Clean styled text blocks simulating markdown */}
                  <div className="flex flex-col gap-6 text-sm leading-relaxed">
                    <div>
                      <h4 className="text-gold-400 font-serif font-bold text-base mb-2">1. Điều kiện tiên quyết & Cài đặt môi trường</h4>
                      <p className="text-zinc-300">
                        Kịch bản tự động hóa này sử dụng <strong>Python 3</strong>. Bạn hãy tải và cài đặt Python từ trang chính thức:{" "}
                        <a href="https://www.python.org/downloads/" target="_blank" rel="noreferrer" className="text-gold-400 hover:underline">
                          python.org
                        </a>
                        . Nhớ đánh dấu vào tùy chọn <code className="bg-luxury-bg px-1.5 py-0.5 rounded font-mono text-xs text-rose-400 border border-luxury-border">Add Python to PATH</code> trong quá trình cài đặt trên hệ điều hành Windows.
                      </p>
                    </div>

                    <div className="bg-luxury-bg p-4 rounded-xl border border-luxury-border">
                      <h4 className="text-gold-400 font-mono font-bold text-xs uppercase tracking-wider mb-2">CÀI ĐẶT THƯ VIỆN PHỤ THUỘC (DEPENDENCIES)</h4>
                      <p className="text-xs text-zinc-400 mb-3">
                        Mở công cụ dòng lệnh (Terminal / Command Prompt / PowerShell) và tiến hành cài đặt:
                      </p>
                      <div className="flex flex-col gap-3">
                        <div>
                          <p className="text-xs text-zinc-300 font-semibold mb-1 font-serif">Cách 1: Bản Playwright (Khuyên dùng - Nhanh, ổn định, nhẹ)</p>
                          <pre className="bg-black/80 text-zinc-300 p-2.5 rounded text-xs overflow-x-auto font-mono border border-luxury-border">
{`pip install playwright schedule
playwright install`}
                          </pre>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-300 font-semibold mb-1 font-serif">Cách 2: Bản Selenium</p>
                          <pre className="bg-black/80 text-zinc-300 p-2.5 rounded text-xs overflow-x-auto font-mono border border-luxury-border">
{`pip install selenium webdriver-manager schedule`}
                          </pre>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-gold-400 font-serif font-bold text-base mb-2">2. Cấu trúc hoạt động của kịch bản lập lịch (Scheduler)</h4>
                      <p className="text-zinc-300">
                        Hệ thống tự động hóa được thiết kế tích hợp cơ chế lập lịch thông minh của thư viện <code className="bg-luxury-bg px-1.5 py-0.5 rounded font-mono text-xs text-gold-400 border border-luxury-border">schedule</code>.
                      </p>
                      <ul className="list-disc pl-5 flex flex-col gap-1.5 text-zinc-400 mt-2">
                        <li>
                          <strong className="text-zinc-200 font-serif">Chế độ Run Now ("now"):</strong> Chạy ngay lập tức khi bạn gõ lệnh <code className="bg-luxury-bg px-1.5 py-0.5 rounded font-mono text-zinc-300 border border-luxury-border">python campaign_automator.py</code>, sau đó tự động tắt trình duyệt và kết thúc tiến trình.
                        </li>
                        <li>
                          <strong className="text-zinc-200 font-serif">Chế độ Schedule ("schedule"):</strong> Tiến trình Python sẽ khởi động ngầm, lắng nghe liên tục thời gian hệ thống và thực hiện quy trình tự động hóa vào đúng khung giờ chỉ định hàng ngày (ví dụ: <code className="bg-luxury-bg px-1.5 py-0.5 rounded font-mono text-gold-400 border border-luxury-border">02:00 AM</code>).
                        </li>
                      </ul>
                    </div>

                    <div className="bg-luxury-bg p-4 rounded-xl border border-luxury-border">
                      <h4 className="text-gold-400 font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-1 font-serif">
                        <AlertTriangle className="w-4 h-4 text-gold-500" /> Mẹo vận hành ngầm trên VPS / Linux Server
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Để kịch bản hẹn giờ luôn chạy ngay cả khi bạn tắt cửa sổ terminal trên máy chủ ảo Linux, sử dụng công cụ <code className="bg-luxury-panel text-zinc-400 px-1.5 rounded font-mono border border-luxury-border/60">nohup</code>:
                      </p>
                      <pre className="bg-black/80 text-zinc-300 p-2.5 rounded text-xs overflow-x-auto font-mono mt-2 border border-luxury-border">
nohup python -u campaign_automator.py &gt; run_logs.txt 2&gt;&amp;1 &amp;
                      </pre>
                      <p className="text-[11px] text-zinc-500 mt-2">
                        Lệnh này sẽ chuyển tiếp toàn bộ logs tiến trình vào tệp <code className="bg-luxury-panel text-zinc-400 px-1.5 rounded border border-luxury-border/60">run_logs.txt</code> giúp bạn dễ dàng theo dõi từ xa.
                      </p>
                    </div>

                    <div>
                      <h4 className="text-gold-400 font-serif font-bold text-base mb-2">3. Minh chứng & Lưu trữ (Screenshots)</h4>
                      <p className="text-zinc-300">
                        Kịch bản của cả Playwright và Selenium đã được viết sẵn cơ chế xử lý ngoại lệ và tự động lưu trữ hình ảnh thông minh:
                      </p>
                      <ul className="list-disc pl-5 flex flex-col gap-1.5 text-zinc-400 mt-2">
                        <li>
                          Khi chạy thành công, ảnh chụp toàn diện trang giao diện Kyujin Box sẽ được lưu tại thư mục <code className="bg-luxury-bg px-1.5 py-0.5 rounded font-mono text-xs text-zinc-300 border border-luxury-border">screenshots/success_screenshot_YYYYMMDD_HHMM.png</code> làm bằng chứng hoàn tất.
                        </li>
                        <li>
                          Khi xảy ra bất kỳ sự cố mạng hoặc lỗi giao diện, ảnh lỗi sẽ được chụp lập tức lưu tại <code className="bg-luxury-bg px-1.5 py-0.5 rounded font-mono text-xs text-rose-400 border border-luxury-border">screenshots_error/error_YYYYMMDD_HHMMSS.png</code> phục vụ debug nhanh chóng.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </div>

        </div>

      </div>

      {/* FOOTER */}
      <footer className="border-t border-luxury-border bg-luxury-bg py-5 px-6 text-center text-xs text-zinc-500 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-inner">
        <p className="text-zinc-500">Kyujin Box Campaign Automator &copy; 2026. Công cụ quản trị chiến dịch tuyển dụng thông minh.</p>
        <p className="flex items-center gap-1.5 text-zinc-400 font-semibold font-serif">
          Dẫn đầu xu hướng tự động hóa dữ liệu
        </p>
      </footer>

    </div>
  );
}
