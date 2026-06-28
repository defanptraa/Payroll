/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Employee, AttendanceLog, PayrollTransaction, OfficeConfig, CompanyMetrics } from "./src/types";

// Setup Gemini SDK safely
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initial Office coordinates (Jakarta City Center - Monas Area)
const officeConfig: OfficeConfig = {
  latitude: -6.175392,
  longitude: 106.827153,
  name: "Jakarta HQ (Monas Center)",
  radiusMeters: 150
};

// Initial Employees
let employees: Employee[] = [
  {
    id: "EMP-001",
    name: "Budi Santoso",
    email: "budi.santoso@sifaster-payroll.id",
    phone: "081234567890",
    department: "IT",
    role: "Senior Fullstack Developer",
    baseSalary: 17500000,
    allowance: 1500000,
    ptkpStatus: "K/1",
    bankName: "Bank Central Asia (BCA)",
    bankAccount: "8021345678"
  },
  {
    id: "EMP-002",
    name: "Siti Rahma",
    email: "siti.rahma@sifaster-payroll.id",
    phone: "081298765432",
    department: "Finance",
    role: "Financial Analyst",
    baseSalary: 11000000,
    allowance: 1000000,
    ptkpStatus: "TK/0",
    bankName: "Bank Mandiri",
    bankAccount: "1230004567890"
  },
  {
    id: "EMP-003",
    name: "Andi Wijaya",
    email: "andi.wijaya@sifaster-payroll.id",
    phone: "081344556677",
    department: "Marketing",
    role: "Marketing Manager",
    baseSalary: 15000000,
    allowance: 1200000,
    ptkpStatus: "K/2",
    bankName: "Bank Rakyat Indonesia (BRI)",
    bankAccount: "001201089988506"
  },
  {
    id: "EMP-004",
    name: "Dewi Lestari",
    email: "dewi.lestari@sifaster-payroll.id",
    phone: "082155667788",
    department: "HR",
    role: "HR Specialist",
    baseSalary: 9500000,
    allowance: 800000,
    ptkpStatus: "TK/1",
    bankName: "Bank Negara Indonesia (BNI)",
    bankAccount: "0345678129"
  },
  {
    id: "EMP-005",
    name: "Rian Pratama",
    email: "rian.pratama@sifaster-payroll.id",
    phone: "087844332211",
    department: "Operations",
    role: "Operational Staff",
    baseSalary: 6500000,
    allowance: 500000,
    ptkpStatus: "TK/0",
    bankName: "Bank Syariah Indonesia (BSI)",
    bankAccount: "7021558833"
  }
];

// Initial Attendance Logs for demo
let attendanceLogs: AttendanceLog[] = [
  {
    id: "ATT-101",
    employeeId: "EMP-001",
    employeeName: "Budi Santoso",
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), // Yesterday
    latitude: -6.175385,
    longitude: 106.827140,
    distanceInMeters: 8,
    selfieUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    status: "VALID",
    bonusEarned: 150000
  },
  {
    id: "ATT-102",
    employeeId: "EMP-002",
    employeeName: "Siti Rahma",
    timestamp: new Date(Date.now() - 3600000 * 23).toISOString(),
    latitude: -6.175450,
    longitude: 106.827250,
    distanceInMeters: 14,
    selfieUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    status: "VALID",
    bonusEarned: 150000
  },
  {
    id: "ATT-103",
    employeeId: "EMP-003",
    employeeName: "Andi Wijaya",
    timestamp: new Date(Date.now() - 3600000 * 22).toISOString(),
    latitude: -6.179000, // Remote location
    longitude: 106.830000,
    distanceInMeters: 512,
    selfieUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    status: "REMOTE",
    bonusEarned: 50000
  }
];

// Initial Payroll Transactions
let payrollTransactions: PayrollTransaction[] = [
  {
    id: "PAY-202605-001",
    employeeId: "EMP-001",
    employeeName: "Budi Santoso",
    employeeEmail: "budi.santoso@sifaster-payroll.id",
    ptkpStatus: "K/1",
    period: "Mei 2026",
    baseSalary: 17500000,
    allowance: 1500000,
    attendanceBonus: 150000,
    grossSalary: 19150000,
    biayaJabatan: 500000, // 5% caps at 500.000
    bpjsKesehatan: 350000, // 2% of base salary roughly
    taxableIncomeAnnual: 153600000, // Annual PKP calculation
    pph21Annual: 17040000,
    pph21Monthly: 125333,
    deductionsTotal: 475333,
    netSalary: 18674667,
    status: "PAID",
    processedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    emailSentAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString()
  },
  {
    id: "PAY-202605-002",
    employeeId: "EMP-002",
    employeeName: "Siti Rahma",
    employeeEmail: "siti.rahma@sifaster-payroll.id",
    ptkpStatus: "TK/0",
    period: "Mei 2026",
    baseSalary: 11000000,
    allowance: 1000000,
    attendanceBonus: 150000,
    grossSalary: 12150000,
    biayaJabatan: 500000,
    bpjsKesehatan: 220000,
    taxableIncomeAnnual: 81160000,
    pph21Annual: 6174000,
    pph21Monthly: 431167,
    deductionsTotal: 651167,
    netSalary: 11498833,
    status: "PAID",
    processedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    emailSentAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString()
  }
];

// Helper to calculate PPh 21 Indonesian tax
function calculatePPh21(grossMonthly: number, ptkpStatus: string, bpjsKesehatan: number): {
  biayaJabatan: number;
  taxableIncomeAnnual: number;
  pph21Annual: number;
  pph21Monthly: number;
} {
  // Biaya Jabatan = 5% of gross, max Rp 500.000/month
  const biayaJabatan = Math.min(grossMonthly * 0.05, 500000);
  
  // Net Monthly = Gross Monthly - Biaya Jabatan - BPJS Kesehatan
  const netMonthly = grossMonthly - biayaJabatan - bpjsKesehatan;
  
  // Net Annual = Net Monthly * 12
  const netAnnual = netMonthly * 12;
  
  // PTKP annual matching
  let ptkpAnnual = 54000000; // default TK/0
  switch (ptkpStatus) {
    case "TK/0": ptkpAnnual = 54000000; break;
    case "TK/1": ptkpAnnual = 58500000; break;
    case "TK/2": ptkpAnnual = 63000000; break;
    case "TK/3": ptkpAnnual = 67500000; break;
    case "K/0": ptkpAnnual = 58500000; break;
    case "K/1": ptkpAnnual = 63000000; break;
    case "K/2": ptkpAnnual = 67500000; break;
    case "K/3": ptkpAnnual = 72000000; break;
  }
  
  // Taxable Income Annual (PKP)
  const taxableIncomeAnnual = Math.max(0, netAnnual - ptkpAnnual);
  
  // PPh 21 Progressive Rates (UU HPP 2024 Expansion)
  // - Up to Rp 60M: 5%
  // - Rp 60M to Rp 250M: 15%
  // - Rp 250M to Rp 500M: 25%
  // - Rp 500M to Rp 5B: 30%
  // - Over Rp 5B: 35%
  let remainingPKP = taxableIncomeAnnual;
  let pph21Annual = 0;
  
  if (remainingPKP > 0) {
    const bracket1 = Math.min(remainingPKP, 60000000);
    pph21Annual += bracket1 * 0.05;
    remainingPKP -= bracket1;
  }
  if (remainingPKP > 0) {
    const bracket2 = Math.min(remainingPKP, 190000000); // 250M - 60M
    pph21Annual += bracket2 * 0.15;
    remainingPKP -= bracket2;
  }
  if (remainingPKP > 0) {
    const bracket3 = Math.min(remainingPKP, 250000000); // 500M - 250M
    pph21Annual += bracket3 * 0.25;
    remainingPKP -= bracket3;
  }
  if (remainingPKP > 0) {
    const bracket4 = Math.min(remainingPKP, 4500000000); // 5B - 500M
    pph21Annual += bracket4 * 0.30;
    remainingPKP -= bracket4;
  }
  if (remainingPKP > 0) {
    pph21Annual += remainingPKP * 0.35;
  }
  
  const pph21Monthly = Math.round(pph21Annual / 12);
  
  return {
    biayaJabatan: Math.round(biayaJabatan),
    taxableIncomeAnnual: Math.round(taxableIncomeAnnual),
    pph21Annual: Math.round(pph21Annual),
    pph21Monthly: Math.round(pph21Monthly)
  };
}

// Distance calculation using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// API Routes
// 1. Office location configuration
app.get("/api/office-config", (req, res) => {
  res.json(officeConfig);
});

app.post("/api/office-config", (req, res) => {
  const { latitude, longitude, name, radiusMeters } = req.body;
  if (typeof latitude === "number" && typeof longitude === "number") {
    officeConfig.latitude = latitude;
    officeConfig.longitude = longitude;
    if (name) officeConfig.name = name;
    if (typeof radiusMeters === "number") officeConfig.radiusMeters = radiusMeters;
    return res.json({ success: true, message: "Lokasi kantor pusat berhasil diupdate!", config: officeConfig });
  }
  res.status(400).json({ error: "Koordinat latitude dan longitude tidak valid" });
});

// 2. Employees Endpoints
app.get("/api/employees", (req, res) => {
  res.json(employees);
});

app.post("/api/employees", (req, res) => {
  const { name, email, phone, department, role, baseSalary, allowance, ptkpStatus, bankName, bankAccount } = req.body;
  
  if (!name || !email || !department || !role || !baseSalary || !ptkpStatus) {
    return res.status(400).json({ error: "Mohon isi semua data wajib karyawan." });
  }

  const idCode = `EMP-00${employees.length + 1}`;
  const newEmp: Employee = {
    id: idCode,
    name,
    email,
    phone: phone || "-",
    department,
    role,
    baseSalary: Number(baseSalary),
    allowance: Number(allowance) || 0,
    ptkpStatus,
    bankName: bankName || "BCA",
    bankAccount: bankAccount || "0"
  };

  employees.push(newEmp);
  res.json({ success: true, message: `Karyawan ${name} berhasil didaftarkan ke sistem!`, employee: newEmp });
});

// 3. Attendance Clock-in via selfie & Location
app.get("/api/attendance", (req, res) => {
  res.json(attendanceLogs);
});

app.post("/api/attendance", (req, res) => {
  const { employeeId, latitude, longitude, selfieUrl } = req.body;

  if (!employeeId || !latitude || !longitude || !selfieUrl) {
    return res.status(400).json({ error: "Gagal memproses absensi. Data lokasi, karyawan, dan selfie wajib disediakan." });
  }

  const employee = employees.find(e => e.id === employeeId);
  if (!employee) {
    return res.status(404).json({ error: "Karyawan tidak ditemukan." });
  }

  // Calculate distance
  const distance = calculateDistance(latitude, longitude, officeConfig.latitude, officeConfig.longitude);
  const isWithinRadius = distance <= officeConfig.radiusMeters;
  
  // Set attendance status and calculate bonus addition
  const status = isWithinRadius ? "VALID" : "REMOTE";
  const bonusEarned = isWithinRadius ? 150000 : 50000; // Rp 150.000 for Office check-in, Rp 50.000 for compliant Remote check-in

  const newLog: AttendanceLog = {
    id: `ATT-${101 + attendanceLogs.length}`,
    employeeId,
    employeeName: employee.name,
    timestamp: new Date().toISOString(),
    latitude,
    longitude,
    distanceInMeters: distance,
    selfieUrl,
    status,
    bonusEarned
  };

  attendanceLogs.unshift(newLog); // Prepend to show newest first

  res.json({
    success: true,
    message: isWithinRadius 
      ? `Absensi Sukses! Lokasi VALID (Jarak: ${distance}m dari Kantor Pusat). Bonus absensi Rp ${bonusEarned.toLocaleString("id-ID")} ditambahkan.` 
      : `Absensi luar kantor tercatat! Jarak: ${distance}m. Bonus absensi Rp ${bonusEarned.toLocaleString("id-ID")} akan diperhitungkan.`,
    log: newLog
  });
});

// 4. Payroll operations
app.get("/api/payroll", (req, res) => {
  // Let's dynamically construct missing periods or allow fetching list
  // If query specifies period, filter or generate draft for current period
  const period = req.query.period as string || "Juni 2026";
  
  // We want to generate automatic payroll drafts for all employees if not yet exists
  const existingForPeriod = payrollTransactions.filter(t => t.period === period);
  
  if (existingForPeriod.length < employees.length) {
    // Generate draft transactions for employees missing in this period
    employees.forEach(emp => {
      const hasTx = existingForPeriod.some(t => t.employeeId === emp.id);
      if (!hasTx) {
        // Calculate accumulated attendance bonus for this employee in this period
        // For simplicity, we match any attendance logs and sum their bonuses
        const empAttendanceBonus = attendanceLogs
          .filter(a => a.employeeId === emp.id)
          .reduce((sum, a) => sum + a.bonusEarned, 0);

        const grossSalary = emp.baseSalary + emp.allowance + empAttendanceBonus;
        // BPJS is simulated as 2% of Base Salary
        const bpjsKesehatan = Math.round(emp.baseSalary * 0.02);

        const taxDetails = calculatePPh21(grossSalary, emp.ptkpStatus, bpjsKesehatan);

        const deductionsTotal = bpjsKesehatan + taxDetails.pph21Monthly;
        const netSalary = grossSalary - deductionsTotal;

        const draftTx: PayrollTransaction = {
          id: `PAY-${period.replace(/\s+/g, "")}-${emp.id}`,
          employeeId: emp.id,
          employeeName: emp.name,
          employeeEmail: emp.email,
          ptkpStatus: emp.ptkpStatus,
          period,
          baseSalary: emp.baseSalary,
          allowance: emp.allowance,
          attendanceBonus: empAttendanceBonus,
          grossSalary,
          biayaJabatan: taxDetails.biayaJabatan,
          bpjsKesehatan,
          taxableIncomeAnnual: taxDetails.taxableIncomeAnnual,
          pph21Annual: taxDetails.pph21Annual,
          pph21Monthly: taxDetails.pph21Monthly,
          deductionsTotal,
          netSalary,
          status: "DRAFT"
        };
        payrollTransactions.push(draftTx);
      }
    });
  }

  // Reload filtered period transactions
  const periodTx = payrollTransactions.filter(t => t.period === period);
  res.json(periodTx);
});

// 5. Process salary release / commit payroll transaction
app.post("/api/payroll/process", (req, res) => {
  const { transactionId } = req.body;
  if (!transactionId) {
    return res.status(400).json({ error: "ID Transaksi wajib diisi" });
  }

  const tx = payrollTransactions.find(t => t.id === transactionId);
  if (!tx) {
    return res.status(404).json({ error: "Transaksi penggajian tidak ditemukan" });
  }

  tx.status = "PAID";
  tx.processedAt = new Date().toISOString();

  res.json({
    success: true,
    message: `Gaji untuk ${tx.employeeName} bulan ${tx.period} berhasil diproses & dibayarkan via transfer otomatis ke ${employees.find(e => e.id === tx.employeeId)?.bankName || "Bank"}!`,
    transaction: tx
  });
});

// Update / edit draft payroll components (Base Salary & Allowance)
app.post("/api/payroll/update", (req, res) => {
  const { transactionId, baseSalary, allowance } = req.body;
  
  if (!transactionId) {
    return res.status(400).json({ error: "ID Transaksi wajib diisi" });
  }

  const tx = payrollTransactions.find(t => t.id === transactionId);
  if (!tx) {
    return res.status(404).json({ error: "Transaksi penggajian tidak ditemukan" });
  }

  if (tx.status === "PAID") {
    return res.status(400).json({ error: "Transaksi LUNAS tidak boleh diubah secara sepihak." });
  }

  // Parse new values (or fallback to existing values)
  const newBaseSalary = Number(baseSalary) >= 0 ? Math.round(Number(baseSalary)) : tx.baseSalary;
  const newAllowance = Number(allowance) >= 0 ? Math.round(Number(allowance)) : tx.allowance;

  tx.baseSalary = newBaseSalary;
  tx.allowance = newAllowance;

  // Recalculate
  tx.grossSalary = tx.baseSalary + tx.allowance + tx.attendanceBonus;
  tx.bpjsKesehatan = Math.round(tx.baseSalary * 0.02);

  const taxDetails = calculatePPh21(tx.grossSalary, tx.ptkpStatus, tx.bpjsKesehatan);
  tx.biayaJabatan = taxDetails.biayaJabatan;
  tx.taxableIncomeAnnual = taxDetails.taxableIncomeAnnual;
  tx.pph21Annual = taxDetails.pph21Annual;
  tx.pph21Monthly = taxDetails.pph21Monthly;
  tx.deductionsTotal = tx.bpjsKesehatan + taxDetails.pph21Monthly;
  tx.netSalary = tx.grossSalary - tx.deductionsTotal;

  res.json({
    success: true,
    message: `Gaji untuk ${tx.employeeName} berhasil diperbarui di sistem!`,
    transaction: tx
  });
});

// 6. smart Gemini AI-powered personalized notification email content & logs
app.post("/api/payroll/generate-email", async (req, res) => {
  const { transactionId } = req.body;
  if (!transactionId) {
    return res.status(400).json({ error: "ID Transaksi wajib" });
  }

  const tx = payrollTransactions.find(t => t.id === transactionId);
  if (!tx) {
    return res.status(404).json({ error: "Transaksi tidak ditemukan" });
  }

  // Update status
  tx.emailSentAt = new Date().toISOString();

  let formalEmailContent = `
Sistem Otomatis Payroll SIFASTER - Slip Gaji Tersedia

Kepada Yth. ${tx.employeeName},

Dengan hormat,
Kami menginformasikan bahwa slip gaji Anda untuk periode ${tx.period} telah siap dan sukses diproses oleh sistem Payroll SIFASTER.

Berikut ringkasan singkat penggajian Anda:
- Gaji Pokok: Rp ${tx.baseSalary.toLocaleString("id-ID")}
- Tunjangan Jabatan/Lainnya: Rp ${tx.allowance.toLocaleString("id-ID")}
- Bonus Kehadiran (Selfie GPS): Rp ${tx.attendanceBonus.toLocaleString("id-ID")}
- Total Gaji Kotor: Rp ${tx.grossSalary.toLocaleString("id-ID")}
- Potongan BPJS (2%): Rp ${tx.bpjsKesehatan.toLocaleString("id-ID")}
- Pajak PPh 21 Terhitung (Monthly): Rp ${tx.pph21Monthly.toLocaleString("id-ID")}
- TOTAL DITERIMA (NET HOME PAY): Rp ${tx.netSalary.toLocaleString("id-ID")}

Gaji telah ditransfer langsung ke rekening Bank terdaftar Anda. Terima kasih atas dedikasi dan kerja keras Anda yang luar biasa.

Salam hangat,
HR & Finance Administrator (SIFASTER Auto-Mailer)
  `;

  // Try to use Gemini model to specialize it if available
  if (ai) {
    try {
      const prompt = `
        Anda adalah Senior HR Coordinator & Admin Penggajian dari "Payroll SIFASTER".
        Buatlah tulisan email notifikasi slip gaji profesional dalam Bahasa Indonesia yang hangat, sopan, dan memotivasi karyawan berikut.
        Tampilkan rincian slip dalam format yang rapi dan tambahkan ucapan terima kasih yang tulus yang disesuaikan dengan kontribusi mereka.
        
        Data Karyawan:
        - Nama Karyawan: ${tx.employeeName}
        - Periode: ${tx.period}
        - Gaji Pokok: Rp ${tx.baseSalary.toLocaleString("id-ID")}
        - Tunjangan: Rp ${tx.allowance.toLocaleString("id-ID")}
        - Bonus Tambahan Absensi GPS: Rp ${tx.attendanceBonus.toLocaleString("id-ID")}
        - TOTAL BERSIH DITERIMA (Take Home Pay): Rp ${tx.netSalary.toLocaleString("id-ID")}
        - Status Pajak PTKP: ${tx.ptkpStatus}
        
        Format output harus berupa surat email formal Indonesia yang siap dikirim, dimulai dengan subjek email di baris pertama.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      if (response.text) {
        formalEmailContent = response.text;
      }
    } catch (err: any) {
      console.error("Gagal menggunakan Gemini AI, fallback ke template default:", err.message);
    }
  }

  res.json({
    success: true,
    message: `Notifikasi email otomatis sukses dikirim ke ${tx.employeeEmail}!`,
    emailSubject: `[SIFASTER Payroll] Slip Gaji Elektronik - ${tx.period} - ${tx.employeeName}`,
    emailBody: formalEmailContent,
    sentTo: tx.employeeEmail,
    sentAt: tx.emailSentAt
  });
});

// 7. General Financial Dashboard & Report calculations
app.get("/api/dashboard-metrics", (req, res) => {
  const paidTxs = payrollTransactions.filter(t => t.status === "PAID");
  
  let totalPayrollPaid = 0;
  let totalTaxPaid = 0;
  let totalDeductions = 0;
  
  const departmentBreakdown: { [dept: string]: { salary: number; count: number } } = {};

  // Seed breakdown for empty states
  employees.forEach(e => {
    if (!departmentBreakdown[e.department]) {
      departmentBreakdown[e.department] = { salary: 0, count: 0 };
    }
    departmentBreakdown[e.department].count += 1;
  });

  paidTxs.forEach(tx => {
    totalPayrollPaid += tx.netSalary;
    totalTaxPaid += tx.pph21Monthly;
    totalDeductions += tx.deductionsTotal;

    // Find employee department
    const emp = employees.find(e => e.id === tx.employeeId);
    if (emp) {
      if (!departmentBreakdown[emp.department]) {
        departmentBreakdown[emp.department] = { salary: 0, count: 0 };
      }
      departmentBreakdown[emp.department].salary += tx.netSalary;
    }
  });

  const metrics: CompanyMetrics = {
    totalEmployees: employees.length,
    totalPayrollPaid,
    totalTaxPaid,
    totalDeductions,
    totalAttendances: attendanceLogs.length,
    departmentBreakdown
  };

  res.json(metrics);
});

async function startServer() {
  // Vite Integration for Hot Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server "Payroll SIFASTER" is running on port ${PORT}`);
    if (apiKey) {
      console.log("Server successfully connected to Google Gemini API.");
    } else {
      console.warn("Peringatan: GEMINI_API_KEY tidak terkonfigurasi. Menggunakan email template statis.");
    }
  });
}

startServer();
