/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Employee, AttendanceLog, PayrollTransaction, CompanyMetrics, OfficeConfig } from "./types";
import DashboardMetrics from "./components/DashboardMetrics";
import EmployeeManager from "./components/EmployeeManager";
import PayrollProcessor from "./components/PayrollProcessor";
import AttendancePortal from "./components/AttendancePortal";
import { 
  Building2, Users, Receipt, Camera, BellRing, Settings, 
  MapPin, CheckCircle2, UserCircle, Landmark, Sparkles,
  ArrowRight, ArrowLeft, LogOut, ChevronRight, Lock, Key,
  Sun, Moon
} from "lucide-react";

const BOARDING_SLIDES = [
  {
    title: "Presisi Kehadiran GPS",
    description: "Audit kehadiran anti-fraud yang terintegrasi geofencing radius 150m dari kantor Monas. Validasi instan dengan selfie biometrik.",
    badge: "Teknologi Geofence",
    icon: MapPin,
    accentColor: "text-blue-500 bg-blue-50 border-blue-100",
    themeClass: "from-blue-600 to-indigo-700"
  },
  {
    title: "Kalkulasi Gaji Nasional",
    description: "Sistem cerdas menghitung otomatis gaji pokok, bonus absensi, draf BPJS, dan potongan PPh Pasal 21 sesuai UU HPP Pajak Republik Indonesia.",
    badge: "UU Harmonisasi Pajak",
    icon: Receipt,
    accentColor: "text-emerald-500 bg-emerald-50 border-emerald-100",
    themeClass: "from-emerald-600 to-teal-700"
  },
  {
    title: "Draf Notifikasi via AI",
    description: "Teknologi integrasi Gemini AI menyusun draf email slip rincian tunjangan & perpajakan sah secara otomatis untuk dikirim kapan saja.",
    badge: "Disematkan AI Gemini",
    icon: Sparkles,
    accentColor: "text-purple-500 bg-purple-50 border-purple-100",
    themeClass: "from-purple-600 to-pink-700"
  }
];

export default function App() {
  // Splash & Onboarding states
  const [splashActive, setSplashActive] = useState(true);
  const [boardingActive, setBoardingActive] = useState(true);
  const [boardingStep, setBoardingStep] = useState(0);
  const [roleSelectorActive, setRoleSelectorActive] = useState(true);

  // Dark / Light Mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("sifaster-theme");
    return saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  // Sync mode with classList
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("sifaster-theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("sifaster-theme", "light");
    }
  }, [darkMode]);

  // Login flow states
  const [loginRole, setLoginRole] = useState<"MANAGER" | "EMPLOYEE" | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Navigation role state
  const [activeTab, setActiveTab] = useState<"dashboard" | "employees" | "payroll" | "attendance">("dashboard");
  const [selectedRole, setSelectedRole] = useState<"MANAGER" | "EMPLOYEE">("MANAGER");
  
  // Real-time states pulled from server API
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [payrollTransactions, setPayrollTransactions] = useState<PayrollTransaction[]>([]);
  const [dashboardMetrics, setDashboardMetrics] = useState<CompanyMetrics | null>(null);
  const [officeConfig, setOfficeConfig] = useState<OfficeConfig | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState("Juni 2026");

  // Success message / notifications
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Splash timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashActive(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  // Pull initial data on load and when selected period changes
  const refreshAllData = async () => {
    try {
      const [empRes, attRes, payRes, metRes, offRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/attendance"),
        fetch(`/api/payroll?period=${selectedPeriod}`),
        fetch("/api/dashboard-metrics"),
        fetch("/api/office-config")
      ]);

      if (empRes.ok && attRes.ok && payRes.ok && metRes.ok && offRes.ok) {
        const empData = await empRes.json();
        const attData = await attRes.json();
        const payData = await payRes.json();
        const metData = await metRes.json();
        const offData = await offRes.json();

        setEmployees(empData);
        setAttendanceLogs(attData);
        setPayrollTransactions(payData);
        setDashboardMetrics(metData);
        setOfficeConfig(offData);
      }
    } catch (err) {
      console.error("Gagal menyinkronkan data database real-time:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, [selectedPeriod]);

  // Global success trigger
  const triggerSuccessAlert = (message: string) => {
    setSuccessMessage(message);
    // Refresh database parameters automatically
    refreshAllData();
    // Auto-dim after 5 seconds
    setTimeout(() => {
      setSuccessMessage(null);
    }, 5000);
  };

  const handleEmployeeAdded = (newEmp: Employee, message: string) => {
    triggerSuccessAlert(message);
  };

  const handleAttendanceSuccess = (newLog: AttendanceLog, message: string) => {
    triggerSuccessAlert(message);
  };

  const handlePayrollTransactionUpdated = (updatedTx: PayrollTransaction) => {
    refreshAllData();
  };

  // 1. SPLASH SCREEN RENDER
  if (splashActive) {
    return (
      <div className="w-full h-screen bg-slate-950 flex flex-col items-center justify-center text-white" id="splash-screen">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center space-y-6 max-w-sm px-6"
        >
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            {/* Pulsing ring background */}
            <div className="absolute inset-0 bg-blue-500/10 rounded-full animate-ping" />
            <div className="absolute -inset-2 bg-blue-500/20 rounded-full animate-pulse" />
            <div className="relative w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Landmark className="w-7 h-7 text-white" />
            </div>
          </div>
          
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white block">
              SIFASTER <span className="text-[10px] bg-blue-600 font-mono text-white px-1.5 py-0.5 rounded align-middle ml-1 tracking-normal">PRO</span>
            </h1>
            <p className="text-[10px] text-slate-400 tracking-widest uppercase font-mono">
              GPS-Selfie &amp; Smart Payroll
            </p>
          </div>
          
          <div className="pt-6">
            <div className="flex justify-center items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
            </div>
            <p className="text-[9px] text-slate-500 font-mono mt-2">Menyinkronkan gerbang geofence &amp; perpajakan RI...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. BOARDING SLIDES SCREEN RENDER
  if (boardingActive) {
    const currentSlide = BOARDING_SLIDES[boardingStep];
    const SlideIcon = currentSlide.icon;

    return (
      <div className="w-full h-screen bg-slate-50 flex items-center justify-center p-4 select-none" id="boarding-screen">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          className="w-full max-w-md bg-white border border-slate-200 rounded shadow-xl overflow-hidden flex flex-col"
        >
          {/* Progress bar */}
          <div className="h-1 bg-slate-100 w-full flex">
            {BOARDING_SLIDES.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-full flex-1 transition-all duration-300 ${
                  idx <= boardingStep ? "bg-blue-600" : "bg-transparent"
                }`}
              />
            ))}
          </div>

          <div className="p-8 flex-1 flex flex-col items-center text-center space-y-6">
            {/* Slide badge */}
            <span className={`px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border ${currentSlide.accentColor}`}>
              {currentSlide.badge}
            </span>

            {/* Slide Icon gradient display */}
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${currentSlide.themeClass} flex items-center justify-center text-white shadow-md transform rotate-2 hover:rotate-0 transition duration-300`}>
              <SlideIcon className="w-8 h-8" />
            </div>

            {/* Slide Title & Description */}
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-800 tracking-tight uppercase">{currentSlide.title}</h2>
              <p className="text-xs text-slate-500 leading-relaxed min-h-[60px] px-2">{currentSlide.description}</p>
            </div>

            {/* Slider Dots */}
            <div className="flex items-center space-x-1.5">
              {BOARDING_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setBoardingStep(idx)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === boardingStep ? "bg-blue-600 w-5" : "bg-slate-200 hover:bg-slate-300"
                  }`}
                  title={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={() => {
                setBoardingActive(false);
                setRoleSelectorActive(true);
              }}
              className="px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              Lewati Info
            </button>
            
            <button
              onClick={() => {
                if (boardingStep < BOARDING_SLIDES.length - 1) {
                  setBoardingStep(prev => prev + 1);
                } else {
                  setBoardingActive(false);
                  setRoleSelectorActive(true);
                }
              }}
              className="px-4 py-1.5 text-xs font-bold rounded bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-1.5 transition shadow-xs cursor-pointer"
            >
              <span>{boardingStep === BOARDING_SLIDES.length - 1 ? "Mulai Sistem" : "Lanjut"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 3. ROLE SELECTOR ACCESS PORTAL SCREEN RENDER
  if (roleSelectorActive) {
    const handleLoginSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError(null);
      const u = username.trim().toLowerCase();
      const p = password;
      if (loginRole === "MANAGER") {
        if (u === "admin" && p === "admin123") {
          setSelectedRole("MANAGER");
          setActiveTab("dashboard");
          setRoleSelectorActive(false);
          setLoginRole(null);
          setUsername("");
          setPassword("");
        } else {
          setLoginError("Username atau password salah! (Hint: admin / admin123)");
        }
      } else {
        if (u === "karyawan" && p === "karyawan123") {
          setSelectedRole("EMPLOYEE");
          setActiveTab("attendance");
          setRoleSelectorActive(false);
          setLoginRole(null);
          setUsername("");
          setPassword("");
        } else {
          setLoginError("Username atau password salah! (Hint: karyawan / karyawan123)");
        }
      }
    };

    return (
      <div className="w-full h-screen bg-slate-50 flex flex-col items-center justify-center p-4 select-none" id="role-selector-screen">
        <AnimatePresence mode="wait">
          {loginRole ? (
            <motion.div
              key="login-form-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-sm bg-white border border-slate-200 rounded p-6 shadow-xl space-y-4 text-left"
              id="login-form-card-element"
            >
              {/* Back Button */}
              <button
                onClick={() => {
                  setLoginRole(null);
                  setLoginError(null);
                  setUsername("");
                  setPassword("");
                }}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition cursor-pointer font-bold pb-2 border-b border-slate-100 w-full"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Pilih Gerbang Portal Lain</span>
              </button>

              {/* Login Title */}
              <div className="pt-2 text-center space-y-1">
                <div className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center ${loginRole === "MANAGER" ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"}`}>
                  {loginRole === "MANAGER" ? <Building2 className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                </div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                  Otentikasi {loginRole === "MANAGER" ? "Manajer / Admin" : "Portal Karyawan"}
                </h3>
                <p className="text-[11px] text-slate-400">Silakan masukkan kredensial hak akses Anda yang sah.</p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3 pt-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Username / ID Pegawai</label>
                  <input
                    type="text"
                    className="w-full px-3 py-1.5 border border-slate-250 bg-slate-50 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium text-slate-700"
                    placeholder={loginRole === "MANAGER" ? "Contoh: admin" : "Contoh: karyawan"}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kata Sandi (Password)</label>
                  <input
                    type="password"
                    className="w-full px-3 py-1.5 border border-slate-250 bg-slate-50 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium text-slate-700 font-mono"
                    placeholder="Masukkan password Anda..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                {loginError && (
                  <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium rounded flex items-center gap-1.5 animate-pulse">
                    <span>⚠️</span>
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full py-2 text-white font-bold text-xs rounded transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                    loginRole === "MANAGER" ? "bg-blue-600 hover:bg-blue-700" : "bg-purple-600 hover:bg-purple-700"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Kirim &amp; Buka Portal</span>
                </button>
              </form>

              {/* Helper Demo Account Details Hint */}
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded text-[10px] font-mono text-slate-500 space-y-1.5">
                <p className="font-bold text-slate-700 uppercase tracking-wider text-[9px]">Uji Coba Demo (Sandbox Kredensial):</p>
                <div className="grid grid-cols-2 gap-1.5 shadow-2xs">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase font-bold block mb-0.5">Username:</span>
                    <button type="button" className="w-full bg-white border border-slate-200 px-1 py-0.5 text-[9px] rounded text-slate-800 font-bold block text-center cursor-pointer hover:bg-slate-100 transition" onClick={() => setUsername(loginRole === "MANAGER" ? "admin" : "karyawan")}>
                      {loginRole === "MANAGER" ? "admin" : "karyawan"}
                    </button>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase font-bold block mb-0.5">Password:</span>
                    <button type="button" className="w-full bg-white border border-slate-200 px-1 py-0.5 text-[9px] rounded text-slate-800 font-bold block text-center cursor-pointer hover:bg-slate-100 transition" onClick={() => setPassword(loginRole === "MANAGER" ? "admin123" : "karyawan123")}>
                      {loginRole === "MANAGER" ? "admin123" : "karyawan123"}
                    </button>
                  </div>
                </div>
                <p className="text-[8px] italic text-slate-450 leading-tight text-center pt-1 block">Tombol di atas otomatis mengetik data demi kemudahan evaluasimu.</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="role-selection"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full max-w-xl text-center space-y-6"
            >
              {/* Header Title */}
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-blue-600" /> Pengaman Portal SIFASTER
                </div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl uppercase">Pilih Gerbang Dashboard Utama</h1>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Silakan pilih hak akses pintu masuk Anda untuk mengarahkan ke fungsionalitas sistem yang bersangkutan.
                </p>
              </div>

              {/* Core access cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                {/* Card 1: Admin / Manager */}
                <motion.div
                  whileHover={{ y: -3, shadow: "0 10px 15px -3px rgb(0 0 0 / 0.05)" }}
                  onClick={() => {
                    setLoginRole("MANAGER");
                    setLoginError(null);
                  }}
                  className="bg-white border border-slate-200 hover:border-blue-500 rounded p-5 transition duration-150 cursor-pointer flex flex-col justify-between space-y-4 shadow-xs group"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 bg-blue-50 border border-blue-150 rounded flex items-center justify-center text-blue-600">
                      <Building2 className="w-5 h-5" />
                    </div>
                    
                    <div>
                      <h3 className="text-xs font-bold uppercase text-slate-800">Admin / Manager Portal</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Otoritas kendali penuh manajemen operasional divisi &amp; payroll.</p>
                    </div>

                    <ul className="space-y-1.5 text-[11px] text-slate-600 border-t border-slate-100 pt-3">
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-blue-500" />
                        <span>Kelola list data diri karyawan</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-blue-500" />
                        <span>Verifikasi geofence kehadiran</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-blue-500" />
                        <span>Hitung BPJS &amp; PPh21 rill</span>
                      </li>
                    </ul>
                  </div>

                  <button className="w-full py-1.5 bg-slate-900 group-hover:bg-blue-600 text-white font-bold text-xs rounded transition flex items-center justify-center gap-1 cursor-pointer">
                    <span>Masuk Manajemen</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>

                {/* Card 2: Karyawan / Employee */}
                <motion.div
                  whileHover={{ y: -3, shadow: "0 10px 15px -3px rgb(0 0 0 / 0.05)" }}
                  onClick={() => {
                    setLoginRole("EMPLOYEE");
                    setLoginError(null);
                  }}
                  className="bg-white border border-slate-200 hover:border-purple-500 rounded p-5 transition duration-150 cursor-pointer flex flex-col justify-between space-y-4 shadow-xs group"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 bg-purple-50 border border-purple-150 rounded flex items-center justify-center text-purple-600">
                      <Users className="w-5 h-5" />
                    </div>
                    
                    <div>
                      <h3 className="text-xs font-bold uppercase text-slate-800">Karyawan Portal</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Akses mandiri karyawan untuk pencatatan kehadiran &amp; slip.</p>
                    </div>

                    <ul className="space-y-1.5 text-[11px] text-slate-600 border-t border-slate-100 pt-3">
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-purple-500" />
                        <span>Clock-In harian selfie GPS</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-purple-500" />
                        <span>Periksa sisa bonus hadir</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-purple-500" />
                        <span>Cetak slip gaji rahasia</span>
                      </li>
                    </ul>
                  </div>

                  <button className="w-full py-1.5 bg-slate-900 group-hover:bg-purple-600 text-white font-bold text-xs rounded transition flex items-center justify-center gap-1 cursor-pointer">
                    <span>Masuk Portal Staff</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              </div>

              <p className="text-[9px] text-slate-400 font-mono italic">
                PT. SIFASTER GLOBAL INDONESIA &bull; Sesuai UU HPP Republik Indonesia Pajak Harmonisasi
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-slate-50 text-slate-900 font-sans flex overflow-hidden" id="sifaster-app-wrapper">
      
      {/* Sidebar - High Density Design Theme */}
      <aside className="w-60 bg-slate-905 bg-slate-900 text-white flex flex-col flex-shrink-0" id="sifaster-sidebar">
        <div className="p-5 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-tighter text-blue-400 flex items-center gap-2">
            <Landmark className="w-4.5 h-4.5 text-blue-400 animate-pulse" />
            <span>SIFASTER</span>
            <span className="text-white font-light text-[10px] block tracking-wide font-mono bg-blue-600/30 px-1 rounded">PRO</span>
          </h1>
          <span className="text-slate-400 font-light text-[11px] block mt-1">PAYROLL SYSTEM</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {selectedRole === "MANAGER" ? (
            <>
              <div className="text-slate-500 text-[10px] font-bold uppercase mb-2 px-2 tracking-wider">Management</div>
              <button
                id="tab-dashboard"
                onClick={() => setActiveTab("dashboard")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs text-left transition font-semibold cursor-pointer ${
                  activeTab === "dashboard" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Dashboard Financial</span>
              </button>
              <button
                id="tab-employees"
                onClick={() => setActiveTab("employees")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs text-left transition font-semibold cursor-pointer ${
                  activeTab === "employees" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Roster Karyawan</span>
              </button>
              <button
                id="tab-payroll"
                onClick={() => setActiveTab("payroll")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs text-left transition font-semibold cursor-pointer ${
                  activeTab === "payroll" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Proses Gaji (Payroll)</span>
              </button>
              <button
                id="tab-attendance-manager"
                onClick={() => setActiveTab("attendance")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs text-left transition font-semibold cursor-pointer ${
                  activeTab === "attendance" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Monitoring Absensi</span>
              </button>
            </>
          ) : (
            <>
              <div className="text-slate-500 text-[10px] font-bold uppercase mb-2 px-2 tracking-wider">Employee Portal</div>
              <button
                id="tab-absensi-employee"
                onClick={() => setActiveTab("attendance")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs text-left transition font-semibold cursor-pointer ${
                  activeTab === "attendance" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Clock-In Selfie GPS</span>
              </button>
              <button
                id="tab-salary-employee"
                onClick={() => setActiveTab("payroll")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs text-left transition font-semibold cursor-pointer ${
                  activeTab === "payroll" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Intip Slip Gaji Saya</span>
              </button>
            </>
          )}
        </nav>

        {/* Footer Profile Details */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex-shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                {selectedRole === "MANAGER" ? "AD" : "EM"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate text-slate-100">{selectedRole === "MANAGER" ? "Admin Manager" : "Karyawan SIFASTER"}</div>
                <div className="text-[9px] text-slate-400 font-mono tracking-tight truncate">System Operational</div>
              </div>
            </div>
            <button
              onClick={() => {
                setRoleSelectorActive(true);
              }}
              title="Ganti Peran / Keluar"
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer flex-shrink-0"
              id="btn-logout-role"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Top Header of the High Density layout */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 z-20">
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="text-slate-400 font-semibold uppercase text-[9px] tracking-wider">Periode Gaji:</span>
            <select 
              className="bg-slate-100 font-bold border-none rounded px-2.5 py-1 text-xs select-none text-slate-700 outline-none cursor-pointer hover:bg-slate-200 transition"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <option value="Juni 2026">Juni 2026</option>
              <option value="Mei 2026">Mei 2026</option>
              <option value="April 2026">April 2026</option>
            </select>
            <span className="text-slate-300">|</span>
            <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border border-green-200">
              Live Database Connected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider hidden sm:inline">Mode Tampilan:</span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 transition duration-150 cursor-pointer text-xs font-bold text-slate-700"
              title={darkMode ? "Ubah ke Mode Cerah" : "Ubah ke Mode Gelap"}
              id="theme-toggle-btn"
            >
              {darkMode ? (
                <span className="flex items-center gap-1.5 text-amber-500">
                  <Sun className="w-3.5 h-3.5 animate-[spin_4s_linear_infinite]" />
                  <span>Mode Cerah</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-slate-650">
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Mode Gelap</span>
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Global Notifications Alert bar - high-density integrated banner */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="mx-6 mt-4 bg-green-50 border border-green-200 p-3 rounded flex items-center justify-between gap-3 flex-shrink-0"
              id="global-success-banner"
            >
              <div className="flex items-center gap-3">
                <div className="bg-green-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
                <div className="text-green-800 font-semibold text-xs">
                  {successMessage}
                </div>
              </div>
              <button 
                onClick={() => setSuccessMessage(null)}
                className="text-green-600 hover:text-green-800 text-sm font-bold px-1 select-none cursor-pointer"
              >
                &times;
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Work Area Panels */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" id="workspace-body">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3" id="applet-loader">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
              <p className="text-xs text-slate-450 font-mono tracking-wider">Syncing database via SIFASTER core...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                {/* Router */}
                {activeTab === "dashboard" && dashboardMetrics && (
                  <DashboardMetrics metrics={dashboardMetrics} />
                )}

                {activeTab === "employees" && (
                  <EmployeeManager 
                    employees={employees} 
                    onEmployeeAdded={handleEmployeeAdded} 
                  />
                )}

                {activeTab === "payroll" && (
                  <PayrollProcessor 
                    transactions={payrollTransactions}
                    selectedPeriod={selectedPeriod}
                    onPeriodChanged={setSelectedPeriod}
                    onTransactionUpdated={handlePayrollTransactionUpdated}
                    triggerGlobalSuccess={triggerSuccessAlert}
                    userRole={selectedRole}
                  />
                )}

                {activeTab === "attendance" && officeConfig && (
                  <AttendancePortal
                    employees={employees}
                    officeConfig={officeConfig}
                    attendanceLogs={attendanceLogs}
                    onAttendanceSuccess={handleAttendanceSuccess}
                    triggerGlobalSuccess={triggerSuccessAlert}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Dense Footer */}
        <footer className="bg-white border-t border-slate-200 py-3 text-center text-[10px] text-slate-400 font-mono flex-shrink-0" id="main-footer">
          <div>&copy; 2026 PT. SIFASTER GLOBAL INDONESIA &bull; Sesuai UU HPP Republik Indonesia Pajak Harmonisasi</div>
        </footer>

      </main>

      {/* Printable CSS style overrides specifically for print/PDF generation */}
      <style>{`
        @media print {
          /* Hide non-printable workspace areas during individual slip PDF export */
          #sifaster-sidebar, header, #global-success-banner, #main-footer, #workspace-body > div > *:not(#payroll-list-card), #payroll-list-card > *:not(.overflow-x-auto) {
            display: none !important;
          }
          body {
            background: white !important;
            font-size: 10pt;
            color: black !important;
          }
          #workspace-body {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }
          #payroll-table {
            width: 100% !important;
            border-collapse: collapse !important;
          }
          #payroll-table th, #payroll-table td {
            border: 1px solid #ddd !important;
            padding: 8px !important;
          }
          #payslip-modal-overlay,
          #payslip-modal-view,
          #individual-slip-print {
            display: block !important;
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            background: white !important;
            border: none !important;
            box-shadow: none !important;
          }
          #payslip-modal-overlay {
            background: transparent !important;
          }
          #individual-slip-print {
            max-height: none !important;
          }
        }
      `}</style>

    </div>
  );
}
