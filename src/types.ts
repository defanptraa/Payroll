/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  baseSalary: number; // monthly in IDR
  allowance: number;  // allowances like Jabatan/Meal/Transport
  ptkpStatus: "TK/0" | "TK/1" | "TK/2" | "TK/3" | "K/0" | "K/1" | "K/2" | "K/3";
  bankName: string;
  bankAccount: string;
}

export interface AttendanceLog {
  id: string;
  employeeId: string;
  employeeName: string;
  timestamp: string; // ISO string
  latitude: number;
  longitude: number;
  distanceInMeters: number;
  selfieUrl: string; // Base64 data url
  status: "VALID" | "REMOTE" | "INVALID";
  bonusEarned: number; // attendance bonus contribution
}

export interface PayrollTransaction {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  ptkpStatus: string;
  period: string; // e.g. "Juni 2026"
  baseSalary: number;
  allowance: number; // initial allowance
  attendanceBonus: number; // accumulated bonus from VALID attendances
  grossSalary: number; // base + allowances + attendanceBonus
  biayaJabatan: number; // 5% of gross up to Rp 500.000
  bpjsKesehatan: number; // pension & health deduction (e.g., 2% standard)
  taxableIncomeAnnual: number;
  pph21Annual: number;
  pph21Monthly: number;
  deductionsTotal: number; // bpjs + pph21
  netSalary: number; // Take Home Pay
  status: "DRAFT" | "PROCESSED" | "PAID";
  processedAt?: string;
  emailSentAt?: string;
}

export interface CompanyMetrics {
  totalEmployees: number;
  totalPayrollPaid: number;
  totalTaxPaid: number;
  totalDeductions: number;
  totalAttendances: number;
  departmentBreakdown: {
    [department: string]: {
      salary: number;
      count: number;
    };
  };
}

export interface OfficeConfig {
  latitude: number;  // e.g., Jakarta center
  longitude: number;
  name: string;
  radiusMeters: number;
}
