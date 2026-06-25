export interface AutomationConfig {
  login_email: string;
  login_password?: string;
  saiyo_login_id: string;
  campaign_target_name: string;
  kyujin_label: string;
  schedule_time: string;
  run_mode: "now" | "schedule";
}

export type ScriptType = "playwright" | "selenium";

export interface LogEntry {
  timestamp: string;
  type: "info" | "success" | "error" | "warn";
  message: string;
}

export interface SimulationStep {
  id: number;
  title: string;
  description: string;
  url: string;
  duration: number; // in milliseconds
}
