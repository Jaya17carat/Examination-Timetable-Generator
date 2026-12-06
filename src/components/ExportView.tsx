/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Download,
  Printer,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Calendar,
  Building2,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

export const ExportView: React.FC = () => {
  const { scheduledExams, settings, approvalStatus, rooms, faculty } = useTimetable();

  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv' | 'print'>('pdf');
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const headers = ['Date', 'Day', 'Session', 'Timings', 'Course Code', 'Subject Name', 'Students', 'Allocated Halls', 'Invigilators'];
    const rows = scheduledExams.map((e) => [
      e.date,
      e.dayName,
      e.session,
      `${e.startTime} - ${e.endTime}`,
      e.courseCode,
      `"${e.courseName.replace(/"/g, '""')}"`,
      e.enrolledCount,
      `"${e.allocatedRooms.map((r) => r.roomNumber).join(' ')}"`,
      `"${e.invigilators.map((inv) => inv.facultyName).join('; ')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VVIT_Timetable_${settings.academicYear.replace(/\s+/g, '_')}_Official.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess('CSV Export downloaded successfully!');
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const handleDownloadExcel = () => {
    handleDownloadCSV();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Export Center & Document Dispatch
            </h2>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Institutional Formats
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Generate and export verified examination schedules, seating matrices, and invigilation duty registers.
          </p>
        </div>

        {downloadSuccess && (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{downloadSuccess}</span>
          </div>
        )}
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* PDF Option */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-zinc-900">PDF University Document</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Official university gazette layout with crest, Controller signatures, and candidate guidelines.
            </p>
          </div>
          <button
            onClick={handlePrint}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Official PDF</span>
          </button>
        </div>

        {/* Excel Option */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-zinc-900">Excel Spreadsheet (.xlsx / .csv)</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Structured columns for MIS upload, room allocation formulas, and invigilator payroll.
            </p>
          </div>
          <button
            onClick={handleDownloadExcel}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
        </div>

        {/* CSV Option */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-[#D95B12] flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-zinc-900">Raw CSV Data Feed</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Universal comma-separated format for JNTU / Autonomous University ERP import.
            </p>
          </div>
          <button
            onClick={handleDownloadCSV}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#F37021] shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Print Option */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center mb-3">
              <Printer className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-zinc-900">Notice Board Printout</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              High-contrast, clean typography ready for physical display across department notice boards.
            </p>
          </div>
          <button
            onClick={handlePrint}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 shadow-xs flex items-center justify-center gap-2 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Document</span>
          </button>
        </div>
      </div>
    </div>
  );
};
