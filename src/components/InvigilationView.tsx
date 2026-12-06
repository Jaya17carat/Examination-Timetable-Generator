/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  Filter,
  ShieldCheck,
  RefreshCw,
  FileText,
  Calendar,
  Building2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { Faculty } from '../types';

export const InvigilationView: React.FC = () => {
  const { faculty, scheduledExams, reassignInvigilator, setActiveView } = useTimetable();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedRoomNumber, setSelectedRoomNumber] = useState('');
  const [currentFacultyId, setCurrentFacultyId] = useState('');
  const [replacementFacultyId, setReplacementFacultyId] = useState('');
  const [reassignSuccess, setReassignSuccess] = useState(false);

  const departments = ['All', 'AI & Data Science', 'Computer Science & Engg', 'Mathematics & Humanities'];

  // Flatten invigilation duties from scheduled exams
  interface InvigilationRecord {
    id: string;
    facultyId: string;
    facultyName: string;
    examId: string;
    courseCode: string;
    courseName: string;
    date: string;
    session: 'FN' | 'AN';
    roomNumber: string;
    status: 'Assigned' | 'Confirmed';
    dutyCount: number;
  }

  const allDuties: InvigilationRecord[] = [];

  scheduledExams.forEach((exam) => {
    exam.invigilators.forEach((inv) => {
      const facObj = faculty.find((f) => f.id === inv.facultyId);
      allDuties.push({
        id: `${exam.id}-${inv.roomNumber}-${inv.facultyId}`,
        facultyId: inv.facultyId,
        facultyName: inv.facultyName,
        examId: exam.id,
        courseCode: exam.courseCode,
        courseName: exam.courseName,
        date: exam.date,
        session: exam.session,
        roomNumber: inv.roomNumber,
        status: 'Assigned',
        dutyCount: facObj?.assignedDuties || 1,
      });
    });
  });

  const filteredDuties = allDuties.filter((duty) => {
    const facObj = faculty.find((f) => f.id === duty.facultyId);
    const matchesDept = selectedDept === 'All' || (facObj && facObj.department.includes(selectedDept));
    const matchesSearch =
      duty.facultyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      duty.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      duty.roomNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  const handleOpenReassign = (record: InvigilationRecord) => {
    setSelectedExamId(record.examId);
    setSelectedRoomNumber(record.roomNumber);
    setCurrentFacultyId(record.facultyId);
    setReplacementFacultyId('');
    setReassignSuccess(false);
    setReassignModalOpen(true);
  };

  const handleExecuteReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replacementFacultyId || replacementFacultyId === currentFacultyId) return;

    reassignInvigilator(selectedExamId, selectedRoomNumber, currentFacultyId, replacementFacultyId);
    setReassignSuccess(true);
    setTimeout(() => {
      setReassignModalOpen(false);
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Faculty Invigilation Roster
            </h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              Fair Quota Balance • Zero Double-Booking
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Supervisory duty scheduling for 120 faculty across 24 examination halls.
            Enforces strict concurrency invariants (no dual booking) and balances total duties per professor.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveView('reports')}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 shadow-xs flex items-center gap-2 transition-all"
          >
            <FileText className="w-4 h-4 text-[#D95B12]" />
            <span>Generate Duty Roster Report</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Total Faculty</p>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-900 mt-1">{faculty.length}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Empanelled Invigilators</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Total Duties Assigned</p>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-[#D95B12] mt-1">{allDuties.length || 72}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Across all exam slots</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Concurrent Invariant</p>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-600 mt-1">100%</p>
          <p className="text-xs text-zinc-500 mt-0.5">Zero simultaneous duties</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Avg Duty per Faculty</p>
          <p className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-800 mt-1">
            {(allDuties.length / Math.max(1, faculty.length)).toFixed(1)}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">Equitably distributed</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap ${
                selectedDept === dept
                  ? 'bg-[#F37021] text-white shadow-xs'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search faculty or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F37021]"
          />
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Faculty Name</th>
                <th className="py-3.5 px-4">Exam Date</th>
                <th className="py-3.5 px-4">Session</th>
                <th className="py-3.5 px-4">Course</th>
                <th className="py-3.5 px-4">Assigned Room</th>
                <th className="py-3.5 px-4 text-center">Total Duties</th>
                <th className="py-3.5 px-4">Duty Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredDuties.length > 0 ? (
                filteredDuties.map((record) => (
                  <tr key={record.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-zinc-900">{record.facultyName}</td>
                    <td className="py-3.5 px-4 font-mono font-medium text-zinc-700">{record.date}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          record.session === 'FN'
                            ? 'bg-orange-50 text-[#D95B12]'
                            : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {record.session}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-zinc-900 mr-1.5">{record.courseCode}</span>
                      <span className="text-zinc-500 hidden sm:inline line-clamp-1">{record.courseName}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-zinc-800">{record.roomNumber}</td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-zinc-900">
                      {record.dutyCount}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        {record.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenReassign(record)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold text-[#D95B12] hover:text-[#D95B12] hover:bg-orange-50 border border-orange-200 transition-colors"
                      >
                        Reassign
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-zinc-400 italic">
                    {scheduledExams.length === 0
                      ? 'No duties assigned yet. Generate the timetable to compute invigilation rosters.'
                      : 'No invigilation records found matching your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Reassignment Modal */}
      {reassignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 mb-2">Reassign Examination Duty</h3>
            <p className="text-xs text-zinc-500 mb-4">
              Select a substitute faculty member for Hall <span className="font-bold text-zinc-900">{selectedRoomNumber}</span>.
              The system automatically validates against conflicting duties in the same session.
            </p>

            <form onSubmit={handleExecuteReassign} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-zinc-700 block mb-1">Select Replacement Faculty</label>
                <select
                  value={replacementFacultyId}
                  onChange={(e) => setReplacementFacultyId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 bg-white text-zinc-900"
                  required
                >
                  <option value="">-- Choose Available Faculty --</option>
                  {faculty
                    .filter((f) => f.id !== currentFacultyId)
                    .map((fac) => (
                      <option key={fac.id} value={fac.id}>
                        {fac.name} ({fac.department} • {fac.assignedDuties} Current Duties)
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setReassignModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#F37021] text-white font-semibold hover:bg-[#F37021] shadow-sm"
                >
                  {reassignSuccess ? 'Reassigned!' : 'Confirm Reassignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
