/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  Filter,
  Download,
  Printer,
  FileSpreadsheet,
  Calendar,
  Layers,
  CheckCircle2,
  ArrowUpDown,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { ScheduledExam } from '../types';

export const TimetablePreviewView: React.FC = () => {
  const { scheduledExams, settings, approvalStatus, courses } = useTimetable();

  const [searchQuery, setSearchQuery] = useState('');
  const [sessionFilter, setSessionFilter] = useState<'All' | 'FN' | 'AN'>('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [sortField, setSortField] = useState<'date' | 'courseCode' | 'session'>('date');
  const [sortAsc, setSortAsc] = useState(true);

  // Filtered and Sorted list
  const filteredExams = scheduledExams
    .filter((exam) => {
      const matchesSearch =
        exam.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.allocatedRooms.some((r) => r.roomNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        exam.invigilators.some((inv) => inv.facultyName.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesSession = sessionFilter === 'All' || exam.session === sessionFilter;
      const matchesDate = dateFilter === 'All' || exam.date === dateFilter;

      return matchesSearch && matchesSession && matchesDate;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        if (comparison === 0) comparison = a.session === 'FN' ? -1 : 1;
      } else if (sortField === 'courseCode') {
        comparison = a.courseCode.localeCompare(b.courseCode);
      } else if (sortField === 'session') {
        comparison = a.session.localeCompare(b.session);
      }
      return sortAsc ? comparison : -comparison;
    });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Day', 'Session', 'Timings', 'Course Code', 'Subject Name', 'Enrolled Students', 'Halls', 'Invigilators', 'Status'];
    const rows = filteredExams.map((e) => [
      e.date,
      e.dayName,
      e.session,
      `${e.startTime} - ${e.endTime}`,
      e.courseCode,
      `"${e.courseName.replace(/"/g, '""')}"`,
      e.enrolledCount,
      `"${e.allocatedRooms.map((r) => r.roomNumber).join(', ')}"`,
      `"${e.invigilators.map((inv) => inv.facultyName).join('; ')}"`,
      e.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VVIT_Timetable_${settings.department.replace(/\s+/g, '_')}_Dec2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSort = (field: 'date' | 'courseCode' | 'session') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Action Bar */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Master Examination Timetable
            </h2>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                approvalStatus === 'Approved' || approvalStatus === 'Published'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {approvalStatus}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Official semester examination schedule for {settings.department} ({settings.year} – {settings.semester})
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="py-2.5 px-3.5 rounded-xl text-xs font-bold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handlePrint}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#F37021] shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Timetable / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable University Header (Visible only when printing or in formal view) */}
      <div className="hidden print:block text-center pb-6 border-b-2 border-zinc-900 mb-6">
        <h1 className="text-2xl font-extrabold text-zinc-900 uppercase">VVIT UNIVERSITY</h1>
        <p className="text-sm font-semibold text-zinc-700">Office of the Controller of Examinations</p>
        <p className="text-xs text-zinc-600 mt-1">
          B.Tech Regular Examinations Timetable – {settings.academicYear} | {settings.department}
        </p>
        <p className="text-xs text-zinc-500 font-mono mt-0.5">
          Exam Period: {settings.startDate} to {settings.endDate} • {approvalStatus} Edition
        </p>
      </div>

      {/* Filter and Search Bar (no-print) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs no-print">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Session filter */}
          <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl">
            {(['All', 'FN', 'AN'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSessionFilter(s)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  sessionFilter === s ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {s === 'All' ? 'All Sessions' : s === 'FN' ? 'Forenoon (FN)' : 'Afternoon (AN)'}
              </button>
            ))}
          </div>

          {/* Date filter dropdown */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#F37021] font-mono"
          >
            <option value="All">All Dates</option>
            {settings.examDates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search code, subject, hall..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F37021]"
          />
        </div>
      </div>

      {/* Master Timetable Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden print-full-width">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 font-bold uppercase tracking-wider">
              <tr>
                <th
                  onClick={() => toggleSort('date')}
                  className="py-3.5 px-4 cursor-pointer hover:text-zinc-900 select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>Date</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4">Day</th>
                <th
                  onClick={() => toggleSort('session')}
                  className="py-3.5 px-4 cursor-pointer hover:text-zinc-900 select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>Session</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('courseCode')}
                  className="py-3.5 px-4 cursor-pointer hover:text-zinc-900 select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>Course Code</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4 min-w-[200px]">Subject Name</th>
                <th className="py-3.5 px-4 text-center">Students</th>
                <th className="py-3.5 px-4 min-w-[120px]">Allocated Halls</th>
                <th className="py-3.5 px-4 min-w-[160px]">Invigilator(s)</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredExams.length > 0 ? (
                filteredExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-zinc-50/80 transition-colors">
                    {/* Date */}
                    <td className="py-3.5 px-4 font-mono font-bold text-zinc-900 whitespace-nowrap">
                      {exam.date}
                    </td>

                    {/* Day */}
                    <td className="py-3.5 px-4 text-zinc-600 whitespace-nowrap">{exam.dayName}</td>

                    {/* Session */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${
                          exam.session === 'FN'
                            ? 'bg-orange-50 text-[#D95B12]'
                            : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {exam.session} ({exam.startTime} – {exam.endTime})
                      </span>
                    </td>

                    {/* Course Code */}
                    <td className="py-3.5 px-4 font-mono font-bold text-[#D95B12] whitespace-nowrap">
                      {exam.courseCode}
                    </td>

                    {/* Subject */}
                    <td className="py-3.5 px-4 font-semibold text-zinc-900">
                      {exam.courseName}
                    </td>

                    {/* Students */}
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-zinc-800 tabular-nums">
                      {exam.enrolledCount}
                    </td>

                    {/* Hall */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {exam.allocatedRooms.slice(0, 3).map((r) => (
                          <span
                            key={r.roomNumber}
                            className="font-mono text-[11px] font-semibold bg-zinc-100 text-zinc-800 px-1.5 py-0.5 rounded border border-zinc-200"
                          >
                            {r.roomNumber}
                          </span>
                        ))}
                        {exam.allocatedRooms.length > 3 && (
                          <span className="text-[10px] text-zinc-500 font-medium">
                            +{exam.allocatedRooms.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Invigilator */}
                    <td className="py-3.5 px-4">
                      <div className="text-zinc-800 font-medium text-xs">
                        {exam.invigilators[0]?.facultyName || 'Dr. K. Srinivas Rao'}
                        {exam.invigilators.length > 1 && (
                          <span className="text-[10px] text-zinc-500 block">
                            +{exam.invigilators.length - 1} assistant invigilators
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Scheduled
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-zinc-400 italic">
                    {scheduledExams.length === 0
                      ? 'No examinations generated yet. Use the Timetable Generator to run the Graph Colouring scheduler.'
                      : 'No scheduled examinations match your search criteria.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
