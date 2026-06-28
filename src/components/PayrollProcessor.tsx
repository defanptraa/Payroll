/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PayrollTransaction } from "../types";
import { 
  Calculator, FileSpreadsheet, FileText, Mail, CheckCircle2, 
  Clock, CheckSquare, Search, ChevronRight, X, AlertCircle, Share2, Printer,
  Pencil
} from "lucide-react";

interface PayrollProcessorProps {
  transactions: PayrollTransaction[];
  selectedPeriod: string;
  onPeriodChanged: (period: string) => void;
  onTransactionUpdated: (updatedTx: PayrollTransaction) => void;
  triggerGlobalSuccess: (message: string) => void;
  userRole?: string;
}

export default function PayrollProcessor({
  transactions,
  selectedPeriod,
  onPeriodChanged,
  onTransactionUpdated,
  triggerGlobalSuccess,
  userRole = "MANAGER"
}: PayrollProcessorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTxForDetail, setActiveTxForDetail] = useState<PayrollTransaction | null>(null);
  
  // Edit salary state
  const [editingTx, setEditingTx] = useState<PayrollTransaction | null>(null);
  const [editBaseSalary, setEditBaseSalary] = useState<number>(0);
  const [editAllowance, setEditAllowance] = useState<number>(0);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const handleSaveSalaryEdit = async () => {
    if (!editingTx) return;
    setIsSavingEdit(true);
    try {
      const response = await fetch("/api/payroll/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId: editingTx.id,
          baseSalary: editBaseSalary,
          allowance: editAllowance
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        onTransactionUpdated(data.transaction);
        setEditingTx(null);
        triggerGlobalSuccess(`Gaji untuk ${data.transaction.employeeName} BERHASIL DIPERBARUI & DIHITUNG ULANG!`);
      } else {
        alert(data.error || "Gagal memperbarui gaji.");
      }
    } catch (err) {
      alert("Kesalahan koneksi ke server.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Email sending state
  const [isSendingEmail, setIsSendingEmail] = useState<string | null>(null); // transactionId
  const [generatedEmail, setGeneratedEmail] = useState<{ subject: string; body: string; to: string } | null>(null);
  
  // Payment processing state
  const [isProcessingPayment, setIsProcessingPayment] = useState<string | null>(null); // transactionId
  const [processSuccessTx, setProcessSuccessTx] = useState<PayrollTransaction | null>(null);

  const periods = ["Juni 2026", "Mei 2026", "April 2026"];

  const filteredTxs = transactions.filter(tx => {
    const matchSearch = tx.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       tx.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "ALL" || tx.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Export payroll list to Excel CSV format
  const handleExportExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID Transaksi,ID Karyawan,Nama Karyawan,Periode,Status PTKP,Gaji Pokok,Tunjangan Standard,Bonus Absensi,Gaji Kotor,Biaya Jabatan,Potongan BPJS,Pajak Pajero PPh21 (Bulanan),Total Potongan,Gaji Bersih,Status Pembayaran\n";
    
    transactions.forEach(t => {
      csvContent += `"${t.id}","${t.employeeId}","${t.employeeName}","${t.period}","${t.ptkpStatus}",${t.baseSalary},${t.allowance},${t.attendanceBonus},${t.grossSalary},${t.biayaJabatan},${t.bpjsKesehatan},${t.pph21Monthly},${t.deductionsTotal},${t.netSalary},"${t.status}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Gaji_SIFASTER_${selectedPeriod.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerGlobalSuccess("Laporan spreadsheet Berhasil Diekspor untuk Ms Excel!");
  };

  // Quick print/PDF function
  const handlePrintPDF = () => {
    window.print();
  };

  // Trigger processed payment
  const handleProcessPayment = async (transactionId: string) => {
    setIsProcessingPayment(transactionId);
    try {
      const response = await fetch("/api/payroll/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        onTransactionUpdated(data.transaction);
        setProcessSuccessTx(data.transaction); // Open premium success modal
        triggerGlobalSuccess(`Gaji untuk ${data.transaction.employeeName} BERHASIL DIPROSES DI SISTEM!`);
      } else {
        alert(data.error || "Gagal memproses pembayaran gaji.");
      }
    } catch (err) {
      alert("Kesalahan koneksi ke server payroll.");
    } finally {
      setIsProcessingPayment(null);
    }
  };

  // Trigger Gemini-powered email composer
  const handleSendEmailNotification = async (transactionId: string) => {
    setIsSendingEmail(transactionId);
    setGeneratedEmail(null);
    try {
      const response = await fetch("/api/payroll/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setGeneratedEmail({
          subject: data.emailSubject,
          body: data.emailBody,
          to: data.sentTo
        });
        
        // Find local object and update status
        const updatedTx = { ...transactions.find(t => t.id === transactionId)! };
        updatedTx.emailSentAt = data.sentAt;
        onTransactionUpdated(updatedTx);
        
        triggerGlobalSuccess(`Email notifikasi slip gaji berhasil disusun oleh Gemini AI & terkirim ke ${data.sentTo}!`);
      } else {
        alert(data.error || "Gagal merumuskan email melalu kecerdasan artifisial.");
      }
    } catch (err) {
      alert("Kesalahan menyusun email.");
    } finally {
      setIsSendingEmail(null);
    }
  };

  return (
    <div className="space-y-4" id="payroll-processor-root">
      
      {/* Filters bar and Period controls */}
      <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Period Selector tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded border border-slate-200">
          {periods.map(p => (
            <button
              key={p}
              id={`period-tab-${p.replace(/\s+/g, "-")}`}
              onClick={() => onPeriodChanged(p)}
              className={`px-3 py-1.5 text-xs font-bold rounded transition duration-150 cursor-pointer ${
                selectedPeriod === p 
                ? "bg-white text-slate-800 shadow-xs" 
                : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Action Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          {/* XLS Export */}
          <button
            id="btn-export-excel"
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded text-xs font-bold cursor-pointer transition shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
            <span>Ekspor Excel (.CSV)</span>
          </button>

          {/* PDF Print Export */}
          <button
            id="btn-export-pdf"
            onClick={handlePrintPDF}
            className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded text-xs font-bold cursor-pointer transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>Simpan PDF / Cetak</span>
          </button>
        </div>
      </div>

      {/* Transaction Listing Table and Search */}
      <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden" id="payroll-list-card">
        {/* Local Search and status filter */}
        <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama karyawan..."
              id="payroll-search"
              className="pl-8 pr-3 py-1.5 w-full text-xs bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-600"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            id="payroll-status-filter"
            className="px-2 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none cursor-pointer text-slate-700"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Status Penggajian (Semua)</option>
            <option value="DRAFT">Draft Belum Diproses</option>
            <option value="PAID">Lunas Selesai Transaksi</option>
          </select>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-250 text-left" id="payroll-table">
            <thead className="bg-slate-50">
              <tr className="text-[10px] font-bold text-slate-550 uppercase tracking-wider font-mono">
                <th className="px-4 py-3">Karyawan</th>
                <th className="px-4 py-3 text-right">Gaji Pokok &amp; Tunj.</th>
                <th className="px-4 py-3 text-right">Tambahan Absensi GPS</th>
                <th className="px-4 py-3 text-right">Potongan Pajak (PPh21)</th>
                <th className="px-4 py-3 text-right">Gaji Bersih (Take Home)</th>
                <th className="px-4 py-3 text-center">Status Transaksi</th>
                <th className="px-4 py-3 text-center">Aksi / Notifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 font-mono">
                    Tidak ada slip penggajian di periode {selectedPeriod} untuk filter ini.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <div>
                        <div className="font-semibold text-slate-800">{tx.employeeName}</div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center">
                          PTKP: <span className="font-bold text-purple-600 ml-1">{tx.ptkpStatus}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right font-mono">
                      <div className="text-slate-700">Rp {(tx.baseSalary + tx.allowance).toLocaleString("id-ID")}</div>
                      <div className="text-[10px] text-slate-400">Pkk: Rp {tx.baseSalary.toLocaleString("id-ID")}</div>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right font-mono">
                      <span className="text-blue-600 font-semibold">
                        +Rp {tx.attendanceBonus.toLocaleString("id-ID")}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right font-mono text-red-500">
                      -Rp {tx.pph21Monthly.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-right font-mono font-bold text-slate-800 bg-blue-50/10">
                      Rp {tx.netSalary.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                        tx.status === "PAID" 
                        ? "bg-blue-50 text-blue-700 border border-blue-200" 
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}>
                        {tx.status === "PAID" ? (
                          <><CheckSquare className="w-3 h-3 mr-1" /> Sukses Lunas</>
                        ) : (
                          <><Clock className="w-3 h-3 mr-1" /> Menunggu Proses</>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-center text-xs">
                      <div className="flex items-center justify-center space-x-1.5">
                        {userRole === "EMPLOYEE" ? (
                          <button
                            id={`btn-detail-${tx.id}`}
                            onClick={() => setActiveTxForDetail(tx)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs font-semibold cursor-pointer border border-blue-200 transition"
                          >
                            Detail Slip
                          </button>
                        ) : (
                          <>
                            {tx.status === "DRAFT" ? (
                              <>
                                <button
                                  id={`btn-edit-${tx.id}`}
                                  onClick={() => {
                                    setEditingTx(tx);
                                    setEditBaseSalary(tx.baseSalary);
                                    setEditAllowance(tx.allowance);
                                  }}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer transition border border-slate-200"
                                  title="Edit Rincian Gaji Pokok & Tunjangan"
                                >
                                  <Pencil className="w-3 h-3 text-slate-500" />
                                  <span>Edit Gaji</span>
                                </button>
                                <button
                                  id={`btn-pay-${tx.id}`}
                                  onClick={() => handleProcessPayment(tx.id)}
                                  className="bg-blue-600 font-semibold hover:bg-blue-700 text-white px-2.5 py-1 rounded text-xs flex items-center space-x-1 cursor-pointer transition border border-blue-650"
                                >
                                  <span>{isProcessingPayment === tx.id ? "..." : "Bayar Gaji"}</span>
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  id={`btn-email-${tx.id}`}
                                  onClick={() => handleSendEmailNotification(tx.id)}
                                  className={`px-2.5 py-1 rounded text-xs font-bold transition flex items-center space-x-1 cursor-pointer ${
                                    tx.emailSentAt 
                                    ? "bg-slate-100 text-slate-400 cursor-default" 
                                    : "bg-purple-100 hover:bg-purple-200 text-purple-700 border border-purple-150"
                                  }`}
                                  title="Kirim email notifikasi slip gaji otomatis via Gemini"
                                  disabled={!!tx.emailSentAt || isSendingEmail === tx.id}
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>{isSendingEmail === tx.id ? "Menyusun..." : tx.emailSentAt ? "Terkirim" : "Kirim Email"}</span>
                                </button>

                                <button
                                  id={`btn-detail-${tx.id}`}
                                  onClick={() => setActiveTxForDetail(tx)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-705 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer border border-slate-200"
                                >
                                  Detail Slip
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rincian Slip Gaji / Payslip detailed Drawer modal */}
      <AnimatePresence>
        {activeTxForDetail && (
          <div id="payslip-modal-overlay" className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-xl rounded border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
              id="payslip-modal-view"
            >
              {/* Slip Header */}
              <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-blue-400">SLIP GAJI ELEKTRONIK</h4>
                  <p className="text-[10px] text-slate-400 font-mono">ID Slip: {activeTxForDetail.id}</p>
                </div>
                <button 
                  onClick={() => setActiveTxForDetail(null)}
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Slip Content printable */}
              <div className="p-6 space-y-4 overflow-y-auto flex-1 text-slate-700" id="individual-slip-print">
                <div className="flex justify-between items-start border-b border-slate-200 pb-3">
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">PT. SIFASTER GLOBAL INDONESIA</h5>
                    <p className="text-[10px] text-slate-500">Jakarta HQ Center, Indonesia</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-mono">Bulan / Periode</p>
                    <p className="font-bold text-blue-600 text-xs">{activeTxForDetail.period}</p>
                  </div>
                </div>

                {/* Employee Details */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 uppercase font-mono text-[9px] font-bold">Ditujukan Kepada</span>
                    <p className="font-bold text-slate-900 text-xs mt-0.5">{activeTxForDetail.employeeName}</p>
                    <p className="text-slate-500 text-[11px]">{activeTxForDetail.employeeEmail}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 uppercase font-mono text-[9px] font-bold">Status Pajak &amp; Referensi</span>
                    <p className="font-bold text-slate-800 mt-0.5 text-xs">PTKP Status: {activeTxForDetail.ptkpStatus}</p>
                    <p className="text-slate-500 text-[11px]">Bank Transfer Terlaksana</p>
                  </div>
                </div>

                {/* Financial breakdown */}
                <div className="space-y-2 pt-3 border-t border-slate-200">
                  <h6 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide font-mono">Rincian Penerimaan (Pendapatan)</h6>
                  <div className="space-y-1.5 bg-blue-50/10 p-3 rounded border border-blue-100">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Gaji Pokok Sebulan</span>
                      <span className="font-mono font-bold text-slate-800 font-semibold">Rp {activeTxForDetail.baseSalary.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Tunjangan Standard Bulanan</span>
                      <span className="font-mono font-bold text-slate-800 font-semibold">Rp {activeTxForDetail.allowance.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Bonus Khusus Absensi GPS-Selfie</span>
                      <span className="font-mono font-bold text-blue-600">+Rp {activeTxForDetail.attendanceBonus.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between text-xs pt-1.5 border-t border-blue-100 font-bold text-slate-900">
                      <span>Total Gaji Kotor (Gross Salary)</span>
                      <span className="font-mono">Rp {activeTxForDetail.grossSalary.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                {/* Deductions breakdown */}
                <div className="space-y-2">
                  <h6 className="text-[10px] font-bold text-slate-450 uppercase tracking-wide font-mono">Rincian Potongan Wajib</h6>
                  <div className="space-y-1.5 bg-red-50/10 p-3 rounded border border-red-100">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600">Potongan BPJS Jaminan (2%)</span>
                      <span className="font-mono text-slate-800">Rp {activeTxForDetail.bpjsKesehatan.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between text-xs text-red-650 font-semibold">
                      <span>Potongan Pajak PPh Pasal 21 (Monthly)</span>
                      <span className="font-mono">-Rp {activeTxForDetail.pph21Monthly.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between text-xs pt-1.5 border-t border-red-100 font-bold text-slate-900">
                      <span>Total Potongan</span>
                      <span className="font-mono text-red-600 font-bold">Rp {activeTxForDetail.deductionsTotal.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                {/* Net Income Take Home Pay */}
                <div className="p-3 bg-blue-600 text-white rounded flex justify-between items-center shadow-xs">
                  <div>
                    <p className="text-[9px] uppercase font-mono text-blue-100 tracking-wider font-bold">Gaji Bersih Diterima (Take Home Pay)</p>
                    <p className="text-[10px] text-blue-200 mt-0.5">Telah dikreditkan secara otomatis</p>
                  </div>
                  <div className="text-right">
                    <h4 className="text-xl font-bold font-mono">Rp {activeTxForDetail.netSalary.toLocaleString("id-ID")}</h4>
                  </div>
                </div>

                <p className="text-[9px] text-center text-slate-400 italic font-mono">Dokumen elektronik sah yang dihasilkan oleh portal payroll SIFASTER.</p>
              </div>

              {/* Action buttons */}
              <div className="bg-slate-50 p-3 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-white border border-slate-250 hover:border-slate-350 rounded text-slate-700 hover:bg-slate-100 font-bold text-xs flex items-center space-x-1 cursor-pointer transition shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Slip</span>
                </button>
                <button
                  onClick={() => setActiveTxForDetail(null)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded cursor-pointer transition"
                >
                  Tutup Tampilan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Successful Transaction highlighted details popup */}
      <AnimatePresence>
        {processSuccessTx && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              className="bg-white w-full max-w-sm p-5 rounded border border-slate-200 shadow-2xl text-center space-y-4"
              id="payout-success-alert-modal"
            >
              <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 animate-bounce" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">Transaksi Gaji Sukses Diproses!</h3>
                <p className="text-xs text-slate-500">
                  Sistem otomatis SIFASTER telah mendaftarkan transfer dana dan melunasi slip gaji periode <span className="font-semibold">{processSuccessTx.period}</span>.
                </p>
              </div>

              {/* Transaction block */}
              <div className="bg-slate-50 p-3.5 rounded text-left text-[11px] font-mono space-y-1 my-2 border border-slate-220">
                <div className="flex justify-between"><span className="text-slate-400">Penerima:</span> <span className="font-bold text-slate-800">{processSuccessTx.employeeName}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total Kredit (Nett):</span> <span className="font-bold text-blue-700">Rp {processSuccessTx.netSalary.toLocaleString("id-ID")}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Pajak PPh 21 disetor:</span> <span className="font-bold text-purple-700">Rp {processSuccessTx.pph21Monthly.toLocaleString("id-ID")}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Metode:</span> <span className="text-slate-650">Sistem Kliring Instan</span></div>
              </div>

              <div className="flex space-x-3">
                <button
                  id="btn-trigger-email-inside-success"
                  onClick={() => {
                    const txId = processSuccessTx.id;
                    setProcessSuccessTx(null);
                    handleSendEmailNotification(txId);
                  }}
                  className="flex-1 py-1.5 text-xs font-bold rounded bg-purple-600 text-white hover:bg-purple-700 flex items-center justify-center space-x-1 cursor-pointer transition border border-purple-550 shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Kirim Email Slip</span>
                </button>
                <button
                  onClick={() => setProcessSuccessTx(null)}
                  className="flex-1 py-1.5 text-xs font-bold rounded bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 cursor-pointer transition"
                >
                  Selesai
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Email Preview Modal */}
      <AnimatePresence>
        {generatedEmail && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              className="bg-white w-full max-w-md rounded border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
              id="email-preview-modal"
            >
              {/* Header */}
              <div className="p-3 bg-purple-900 text-white flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Mail className="w-5 h-5 text-purple-200" />
                  <div>
                    <h4 className="text-sm font-bold">Mail Composer &amp; Artificial Intelligence Logs</h4>
                    <p className="text-[10px] text-purple-200">Generated server-side utilizing Google Gemini</p>
                  </div>
                </div>
                <button 
                  onClick={() => setGeneratedEmail(null)}
                  className="text-white hover:text-slate-200 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Envelope details */}
              <div className="bg-slate-50 p-4 border-b border-slate-100 text-xs space-y-1">
                <div><span className="text-slate-400 font-medium">To:</span> <span className="font-mono text-slate-705">{generatedEmail.to}</span></div>
                <div><span className="text-slate-400 font-medium">Subject:</span> <span className="font-bold text-slate-805">{generatedEmail.subject}</span></div>
              </div>

              {/* Email Content body */}
              <div className="p-6 overflow-y-auto flex-1 font-sans text-xs text-slate-750 bg-slate-50/20 whitespace-pre-wrap leading-relaxed">
                {generatedEmail.body}
              </div>

              {/* Closing footer action */}
              <div className="p-4 bg-slate-50 border-t border-slate-150 flex justify-between items-center">
                <span className="text-[10px] text-slate-400 font-mono">Status: Terkirim Sukses</span>
                <button
                  onClick={() => setGeneratedEmail(null)}
                  className="px-4 py-2 bg-purple-900 text-white hover:bg-purple-950 font-bold text-xs rounded-lg cursor-pointer"
                >
                  Mengerti
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Salary Modal */}
      <AnimatePresence>
        {editingTx && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-md rounded border border-slate-200 shadow-xl overflow-hidden flex flex-col"
              id="salary-edit-modal"
            >
              <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-blue-400">EDIT RINCIAN GAJI</h4>
                  <p className="text-[10px] text-slate-400 font-mono">Karyawan: {editingTx.employeeName}</p>
                </div>
                <button 
                  onClick={() => setEditingTx(null)}
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="edit-base-salary" className="block text-xs font-bold text-slate-700">Gaji Pokok (IDR)</label>
                  <input
                    type="number"
                    id="edit-base-salary"
                    value={editBaseSalary}
                    onChange={(e) => setEditBaseSalary(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                  <p className="text-[10px] text-slate-400">Gaji pokok bulanan sebelum pajak dan potongan BPJS.</p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-allowance" className="block text-xs font-bold text-slate-700">Tunjangan Bulanan (IDR)</label>
                  <input
                    type="number"
                    id="edit-allowance"
                    value={editAllowance}
                    onChange={(e) => setEditAllowance(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                  <p className="text-[10px] text-slate-400">Tunjangan jabatan, transport, atau tunjangan makan bulanan.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-150 rounded space-y-1 text-[11px] text-slate-600">
                  <div className="flex justify-between">
                    <span>Estimasi Gaji Kotor Baru:</span>
                    <span className="font-mono font-bold">
                      Rp {(editBaseSalary + editAllowance + editingTx.attendanceBonus).toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>(Termasuk Bonus Absensi GPS: Rp {editingTx.attendanceBonus.toLocaleString("id-ID")})</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 border-t border-slate-200 flex justify-end space-x-2">
                <button
                  onClick={() => setEditingTx(null)}
                  className="px-3.5 py-1.5 bg-white border border-slate-250 hover:bg-slate-100 rounded text-slate-700 font-bold text-xs cursor-pointer transition"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveSalaryEdit}
                  disabled={isSavingEdit}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded shadow-xs cursor-pointer transition flex items-center gap-1"
                >
                  {isSavingEdit ? "Menyimpan..." : "Simpan Perubahan Gaji"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
