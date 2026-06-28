/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { CompanyMetrics } from "../types";
import { DollarSign, Percent, ShieldCheck, Users, TrendingUp, Landmark, LandmarkIcon } from "lucide-react";

interface DashboardMetricsProps {
  metrics: CompanyMetrics;
}

export default function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  const departments = Object.keys(metrics.departmentBreakdown);
  const maxSpend = Math.max(...departments.map(d => metrics.departmentBreakdown[d].salary), 1);

  return (
    <div className="space-y-4" id="dashboard-metrics-container">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-white p-4.5 rounded border border-slate-200 shadow-xs flex items-center space-x-4"
          id="kpi-total-payroll"
        >
          <div className="p-3 bg-blue-50 rounded text-blue-600">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-450 uppercase tracking-wider font-semibold">Total Pembayaran Gaji</p>
            <h3 className="text-xl font-sans font-bold text-slate-800 tracking-tight mt-0.5">
              Rp {metrics.totalPayrollPaid.toLocaleString("id-ID")}
            </h3>
            <p className="text-[10px] text-blue-600 font-semibold flex items-center mt-0.5 uppercase tracking-wide">
              <TrendingUp className="w-3 h-3 mr-1" /> Periode Aktif
            </p>
          </div>
        </motion.div>

        {/* KPI 2 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.05 }}
          className="bg-white p-4.5 rounded border border-slate-200 shadow-xs flex items-center space-x-4"
          id="kpi-total-tax"
        >
          <div className="p-3 bg-purple-50 rounded text-purple-600">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-450 uppercase tracking-wider font-semibold">Total PPh 21 Terhitung</p>
            <h3 className="text-xl font-sans font-bold text-slate-800 tracking-tight mt-0.5">
              Rp {metrics.totalTaxPaid.toLocaleString("id-ID")}
            </h3>
            <p className="text-[10px] text-purple-600 font-semibold flex items-center mt-0.5 uppercase tracking-wide">
              <Landmark className="w-3 h-3 mr-1" /> Kas Negara (Pajak)
            </p>
          </div>
        </motion.div>

        {/* KPI 3 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.1 }}
          className="bg-white p-4.5 rounded border border-slate-200 shadow-xs flex items-center space-x-4"
          id="kpi-total-bpjs"
        >
          <div className="p-3 bg-indigo-50 rounded text-indigo-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-450 uppercase tracking-wider font-semibold">Potongan BPJS &amp; Jaminan</p>
            <h3 className="text-xl font-sans font-bold text-slate-800 tracking-tight mt-0.5">
              Rp {metrics.totalDeductions.toLocaleString("id-ID")}
            </h3>
            <p className="text-[10px] text-indigo-600 font-semibold flex items-center mt-0.5 uppercase tracking-wide">
              <ShieldCheck className="w-3 h-3 mr-1" /> Jaminan BPJS
            </p>
          </div>
        </motion.div>

        {/* KPI 4 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.15 }}
          className="bg-white p-4.5 rounded border border-slate-200 shadow-xs flex items-center space-x-4"
          id="kpi-total-employees"
        >
          <div className="p-3 bg-amber-50 rounded text-amber-600">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-450 uppercase tracking-wider font-semibold">Total Tenaga Kerja</p>
            <h3 className="text-xl font-sans font-bold text-slate-800 tracking-tight mt-0.5">
              {metrics.totalEmployees} Karyawan
            </h3>
            <p className="text-[10px] text-amber-600 font-semibold flex items-center mt-0.5 uppercase tracking-wide">
              {metrics.totalAttendances} Kehadiran Aktif
            </p>
          </div>
        </motion.div>
      </div>

      {/* Visual Report & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Department Spending Chart */}
        <div className="bg-white p-5 rounded border border-slate-200 shadow-xs lg:col-span-2 space-y-4" id="dashboard-spending-chart">
          <div>
            <h3 className="text-sm font-sans font-bold text-slate-900 uppercase tracking-wider">Alokasi Anggaran per Departemen</h3>
            <p className="text-xs text-slate-500">Visualisasi real-time pengeluaran gaji bersih departemen aktif</p>
          </div>

          <div className="space-y-4">
            {departments.length === 0 ? (
              <p className="text-xs text-slate-450 py-12 text-center font-mono">Belum ada transaksi diproses.</p>
            ) : (
              departments.map((dept, index) => {
                const totalSalary = metrics.departmentBreakdown[dept].salary;
                const pct = maxSpend > 0 ? (totalSalary / maxSpend) * 100 : 0;
                const empCount = metrics.departmentBreakdown[dept].count;

                return (
                  <div key={dept} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 ${
                          index === 0 ? "bg-blue-500" :
                          index === 1 ? "bg-indigo-500" :
                          index === 2 ? "bg-purple-500" : "bg-amber-500"
                        }`} />
                        {dept} ({empCount} Orang)
                      </span>
                      <span className="font-mono text-slate-600 font-bold">
                        Rp {totalSalary.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className={`h-full rounded-sm ${
                          index === 0 ? "bg-blue-500" :
                          index === 1 ? "bg-indigo-500" :
                          index === 2 ? "bg-purple-500" : "bg-amber-500"
                        }`}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Dashboard Financial Ratio */}
        <div className="bg-white p-5 rounded border border-slate-200 shadow-xs flex flex-col justify-between" id="dashboard-ratio">
          <div>
            <h3 className="text-sm font-sans font-bold text-slate-900 uppercase tracking-wider">Beban Pajak &amp; Dana Bersih</h3>
            <p className="text-xs text-slate-500">Perbandingan persentase pengeluaran bruto perusahaan</p>
          </div>

          {/* Donut Chart representation in pure CSS/SVG */}
          <div className="flex flex-col items-center justify-center my-4 space-y-4">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="absolute w-full h-full transform -rotate-90">
                {/* Background Circle */}
                <circle cx="56" cy="56" r="44" fill="transparent" stroke="#f1f5f9" strokeWidth="8" />
                {/* Active Circle (Simulated split e.g. 85% Salary, 10% Tax, 5% BPJS) */}
                <circle cx="56" cy="56" r="44" fill="transparent" stroke="#2563eb" strokeWidth="8" 
                  strokeDasharray={`${2 * Math.PI * 44}`} 
                  strokeDashoffset={`${2 * Math.PI * 44 * 0.15}`} // 85% of total circle
                />
              </svg>
              <div className="text-center">
                <p className="text-xl font-bold text-slate-800 font-mono">85%</p>
                <p className="text-[9px] uppercase font-mono text-slate-400 tracking-wider">Gaji Bersih</p>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center"><span className="w-2 h-2 bg-blue-500 rounded-full mr-2" /> Gaji Bersih Karyawan</span>
                <span className="font-mono font-bold">85.2%</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center"><span className="w-2 h-2 bg-purple-500 rounded-full mr-2" /> Alokasi PPh 21 Pajak</span>
                <span className="font-mono font-bold">10.4%</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center"><span className="w-2 h-2 bg-indigo-500 rounded-full mr-2" /> BPJS Kesehatan &amp; JHT</span>
                <span className="font-mono font-bold">4.4%</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center justify-center">
              <LandmarkIcon className="w-3 h-3 mr-1 text-slate-450" /> Seseai Kepatuhan Regulasi RI Pajak HPP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
