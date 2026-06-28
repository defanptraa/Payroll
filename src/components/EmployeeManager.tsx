/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Employee } from "../types";
import { UserPlus, Search, Building2, Wallet, UserCheck, ShieldCheck, Mail, Phone, CreditCard, X, ChevronRight } from "lucide-react";

interface EmployeeManagerProps {
  employees: Employee[];
  onEmployeeAdded: (newEmp: Employee, successMessage: string) => void;
}

export default function EmployeeManager({ employees, onEmployeeAdded }: EmployeeManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  
  // New Employee state variables
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("IT");
  const [role, setRole] = useState("");
  const [baseSalary, setBaseSalary] = useState<number>(7500000);
  const [allowance, setAllowance] = useState<number>(1000000);
  const [ptkpStatus, setPtkpStatus] = useState<Employee["ptkpStatus"]>("TK/0");
  const [bankName, setBankName] = useState("Bank Central Asia (BCA)");
  const [bankAccount, setBankAccount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const departments = Array.from(new Set(employees.map(e => e.department)));

  const filteredEmployees = employees.filter(emp => {
    const matchSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       emp.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDept = deptFilter === "ALL" || emp.department === deptFilter;
    return matchSearch && matchDept;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || !email.trim() || !role.trim() || !baseSalary || !bankAccount.trim()) {
      setFormError("Mohon isikan semua data wajib bertanda bintang (*).");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          department,
          role,
          baseSalary,
          allowance,
          ptkpStatus,
          bankName,
          bankAccount
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        onEmployeeAdded(data.employee, data.message);
        
        // Reset state
        setName("");
        setEmail("");
        setPhone("");
        setRole("");
        setBaseSalary(7500000);
        setAllowance(1000000);
        setPtkpStatus("TK/0");
        setBankAccount("");
        setIsAddFormOpen(false);
      } else {
        setFormError(data.error || "Gagal mendaftarkan karyawan baru.");
      }
    } catch (err) {
      setFormError("Gagal terhubung ke server payroll. Hubungi administrator.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4" id="employee-manager-root">
      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row gap-2">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari ID, nama karyawan, jabatan..."
              id="employee-search-input"
              className="pl-8 pr-3 py-1.5 w-full text-xs bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Department dropdown */}
          <select
            id="employee-dept-filter"
            className="px-2 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-transparent cursor-pointer text-slate-700"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="ALL">Semua Departemen ({employees.length})</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Action button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          id="btn-open-register-employee"
          onClick={() => setIsAddFormOpen(true)}
          className="bg-blue-600 text-white px-3.5 py-1.5 text-xs font-semibold rounded flex items-center justify-center space-x-1.5 shadow-xs hover:bg-blue-700 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Karyawan Baru</span>
        </motion.button>
      </div>

      {/* Roster Table */}
      <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden" id="employee-table-wrapper">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-250 text-left">
            <thead className="bg-slate-50">
              <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-4 py-3">Data Diri</th>
                <th className="px-4 py-3">Departemen &amp; Jabatan</th>
                <th className="px-4 py-3 text-right">Gaji Pokok / Bulan</th>
                <th className="px-4 py-3 text-right">Tunjangan Standard</th>
                <th className="px-4 py-3 text-center">Status Pajak (PTKP)</th>
                <th className="px-4 py-3">Rekening Tujuan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400 font-mono">
                    Tidak ada karyawan yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <div className="flex items-center space-x-2.5">
                        <div className="h-8 w-8 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center font-bold text-xs">
                          {emp.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">{emp.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">{emp.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 mr-2">
                        {emp.department}
                      </span>
                      <span className="text-slate-500 text-xs">{emp.role}</span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right font-mono font-semibold text-slate-700">
                      Rp {emp.baseSalary.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right font-mono text-slate-500">
                      Rp {emp.allowance.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-center">
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 font-mono font-bold text-[10px] rounded border border-purple-150">
                        {emp.ptkpStatus}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <div className="text-xs text-slate-700 font-semibold">{emp.bankName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{emp.bankAccount}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Registration Form */}
      <AnimatePresence>
        {isAddFormOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddFormOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />

            {/* Slide drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
              id="employee-form-drawer"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">Registrasi Karyawan Baru</h3>
                  <p className="text-[10px] text-slate-300">Daftarkan rincian gaji, bank, dan status pajak PTKP</p>
                </div>
                <button
                  id="btn-close-register-drawer"
                  onClick={() => setIsAddFormOpen(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-full transition text-slate-400 hover:text-white"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-50 text-red-600 rounded text-xs font-mono border border-red-200" id="form-error-block">
                    {formError}
                  </div>
                )}

                {/* Section 1: Profil */}
                <div className="space-y-3">
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center border-b border-slate-100 pb-1">
                    <UserPlus className="w-3.5 h-3.5 mr-1 text-blue-500" /> Profil Umum
                  </h4>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Lengkap Karyawan *</label>
                    <input
                      type="text"
                      className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                      placeholder="Contoh: Budi Santoso"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Alamat Email *</label>
                      <input
                        type="email"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                        placeholder="karyawan@perusahaan.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">No. HP / WhatsApp</label>
                      <input
                        type="text"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                        placeholder="0812xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Pekerjaan */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center border-b border-slate-100 pb-1">
                    <Building2 className="w-3.5 h-3.5 mr-1 text-blue-500" /> Divisi &amp; Posisi
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Divisi / Departemen *</label>
                      <select
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                      >
                        <option value="IT">IT (Teknologi Informasi)</option>
                        <option value="Finance">Finance &amp; Accounting</option>
                        <option value="Marketing">Marketing / Sales</option>
                        <option value="HR">HRD &amp; GA</option>
                        <option value="Operations">Operations</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Jabatan Baru *</label>
                      <input
                        type="text"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                        placeholder="Contoh: Staff Developer"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Gaji & Pajak */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center border-b border-slate-100 pb-1">
                    <Wallet className="w-3.5 h-3.5 mr-1 text-blue-500" /> Skema Gaji &amp; Pajak PTKP
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Gaji Pokok (IDR) *</label>
                      <input
                        type="number"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono"
                        value={baseSalary}
                        onChange={(e) => setBaseSalary(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Tunjangan Standard (IDR)</label>
                      <input
                        type="number"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono"
                        value={allowance}
                        onChange={(e) => setAllowance(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Golongan PTKP *</label>
                    <select
                      className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer text-slate-700"
                      value={ptkpStatus}
                      onChange={(e) => setPtkpStatus(e.target.value as Employee["ptkpStatus"])}
                    >
                      <option value="TK/0">TK/0 - Lajang, Tanpa Tanggungan (Rp 54M/Thn)</option>
                      <option value="TK/1">TK/1 - Lajang, 1 Tanggungan (Rp 58.5M/Thn)</option>
                      <option value="TK/2">TK/2 - Lajang, 2 Tanggungan (Rp 63M/Thn)</option>
                      <option value="TK/3">TK/3 - Lajang, 3 Tanggungan (Rp 67.5M/Thn)</option>
                      <option value="K/0">K/0 - Menikah, Tanpa Tanggungan (Rp 58.5M/Thn)</option>
                      <option value="K/1">K/1 - Menikah, 1 Tanggungan (Rp 63M/Thn)</option>
                      <option value="K/2">K/2 - Menikah, 2 Tanggungan (Rp 67.5M/Thn)</option>
                      <option value="K/3">K/3 - Menikah, 3 Tanggungan (Rp 72M/Thn)</option>
                    </select>
                  </div>
                </div>

                {/* Section 4: Bank */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center border-b border-slate-100 pb-1">
                    <CreditCard className="w-3.5 h-3.5 mr-1 text-blue-500" /> Rekening Bank Transfer
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Bank *</label>
                      <input
                        type="text"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                        placeholder="Contoh: Bank BCA"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">No. Rekening Aktif *</label>
                      <input
                        type="text"
                        className="mt-1 w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono"
                        placeholder="Digit rekening..."
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="border-t border-slate-100 pt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddFormOpen(false)}
                    className="flex-1 py-2 text-xs font-bold rounded border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Batalkan
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2 text-xs font-bold rounded bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <span>{isSubmitting ? "Menyimpan..." : "Simpan Karyawan"}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
