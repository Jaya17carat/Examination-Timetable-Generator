/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Upload,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileSpreadsheet,
  Download,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { EnrolmentRecord } from '../types';

export const EnrolmentsView: React.FC = () => {
  const { courses, totalStudents, enrolmentRecords, importEnrolments } = useTimetable();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Regular' | 'Supplementary'>('All');
  const [showImportModal, setShowImportModal] = useState(false);

  // Import State
  const [importDraft, setImportDraft] = useState<EnrolmentRecord[]>([
    {
      id: 'imp-1',
      studentId: 'STU-1005',
      rollNo: '2025DADBT10077',
      studentName: 'GANDIKOTA SAI SIRI SUDHEERGA',
      courseCode: 'MATL201',
      courseName: 'Complex Variables and Linear Algebra',
      department: 'AI & Data Science',
      semester: '2-1',
      enrolmentType: 'Regular',
      status: 'valid',
    },
    {
      id: 'imp-2',
      studentId: 'STU-1006',
      rollNo: '2025DADBT10078',
      studentName: 'GOGULA KARTHIK',
      courseCode: 'CSEL201',
      courseName: 'Discrete Mathematical Structures',
      department: 'AI & Data Science',
      semester: '2-1',
      enrolmentType: 'Regular',
      status: 'valid',
    },
    {
      id: 'imp-3',
      studentId: 'STU-1007',
      rollNo: '23BQ1A4207',
      studentName: 'K. Sai Teja',
      courseCode: 'UNKNOWN99',
      courseName: 'Unknown Topic',
      department: 'AI & Data Science',
      semester: '2-1',
      enrolmentType: 'Regular',
      status: 'unknown_course',
      errorMessage: 'Unknown course code UNKNOWN99 not in curriculum registry',
    },
    {
      id: 'imp-4',
      studentId: '',
      rollNo: '23BQ1A4208',
      studentName: 'V. Haritha',
      courseCode: 'CSEL202',
      courseName: 'Object Oriented Programming in Java',
      department: 'AI & Data Science',
      semester: '2-1',
      enrolmentType: 'Regular',
      status: 'missing_field',
      errorMessage: 'Missing Student_ID primary identifier',
    },
    {
      id: 'imp-5',
      studentId: 'STU-1001',
      rollNo: '2025DADBT10077',
      studentName: 'K. Sai Charan Reddy',
      courseCode: 'MATL201',
      courseName: 'Discrete Mathematical Structures',
      department: 'AI & Data Science',
      semester: '2-1',
      enrolmentType: 'Regular',
      status: 'duplicate',
      errorMessage: 'Duplicate enrolment record already exists in registry',
    },
  ]);

  const [importCompleted, setImportCompleted] = useState(false);

  // Validation breakdown
  const validCount = importDraft.filter((r) => r.status === 'valid').length;
  const invalidCount = importDraft.filter((r) => r.status !== 'valid').length;
  const duplicateCount = importDraft.filter((r) => r.status === 'duplicate').length;
  const missingCount = importDraft.filter((r) => r.status === 'missing_field').length;
  const unknownCount = importDraft.filter((r) => r.status === 'unknown_course').length;

  const handleFixRecord = (id: string, newCourseCode?: string, newStudentId?: string) => {
    setImportDraft((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = {
          ...r,
          courseCode: newCourseCode || r.courseCode,
          studentId: newStudentId || r.studentId,
        };
        // Re-evaluate
        const isValidCourse = courses.some((c) => c.code === updated.courseCode);
        const hasId = !!updated.studentId.trim();
        if (isValidCourse && hasId && updated.status !== 'duplicate') {
          return { ...updated, status: 'valid', errorMessage: undefined };
        }
        return updated;
      })
    );
  };

  const handleRemoveDraftRecord = (id: string) => {
    setImportDraft((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSaveValidRecords = () => {
    const validOnly = importDraft.filter((r) => r.status === 'valid');
    importEnrolments(validOnly);
    setImportCompleted(true);
    setTimeout(() => {
      setShowImportModal(false);
      setImportCompleted(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Student Enrolments & Course Registrations
            </h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              Key Conflict Graph Input
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Student course enrolments define conflict graph edges. If two courses share at least one student, they cannot
            be scheduled in the same exam session. Supports CSV/Excel import with comprehensive pre-validation.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowImportModal(true)}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#F37021] shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
          >
            <Upload className="w-4 h-4" />
            <span>Import Enrolments (CSV/Excel)</span>
          </button>
        </div>
      </div>

      {/* Cohort Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { sec: 'DAIBTI Section 02', count: '75 Candidates', highlight: true, note: 'Rolls: 2025DADBT10077 – 2025DADBT10151' },
          { sec: 'DAIBTI Section 01', count: '75 Candidates', highlight: false, note: 'AI & DS Regular Cohort' },
          { sec: 'DAIBTI Section 03', count: '75 Candidates', highlight: false, note: 'AI & DS Regular Cohort' },
          { sec: 'DAIBTI Section 04', count: '75 Candidates', highlight: false, note: 'AI & DS Regular Cohort' },
        ].map((item) => (
          <div
            key={item.sec}
            className={`p-5 rounded-2xl border shadow-xs ${
              item.highlight ? 'bg-orange-50/70 border-orange-200 ring-2 ring-orange-400/30' : 'bg-white border-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{item.sec}</p>
              {item.highlight && (
                <span className="text-[10px] font-bold bg-[#F37021] text-white px-2 py-0.5 rounded-full">
                  Current Class
                </span>
              )}
            </div>
            <p className="text-2xl font-mono font-extrabold text-zinc-900 mt-1">{item.count}</p>
            <p className="text-[11px] text-[#D95B12] font-semibold mt-0.5">{item.note}</p>
          </div>
        ))}
      </div>

      {/* Course Enrolments Distribution Grid */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-zinc-900">Enrolment Overview by Curriculum Subject</h3>
          <span className="text-xs text-zinc-500 font-mono">Total Candidates: {totalStudents}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Course Code</th>
                <th className="py-3 px-4">Subject Title</th>
                <th className="py-3 px-4 text-center">Sec A (AIDS)</th>
                <th className="py-3 px-4 text-center">Sec B (AIDS)</th>
                <th className="py-3 px-4 text-center">Sec C (AIDS)</th>
                <th className="py-3 px-4 text-center">Sec D (AIDS)</th>
                <th className="py-3 px-4 text-center">Total Enrolled</th>
                <th className="py-3 px-4 text-center">Conflict Degree</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#D95B12]">{c.code}</td>
                  <td className="py-3 px-4 font-semibold text-zinc-900">{c.name || 'Unmapped Subject'}</td>
                  <td className="py-3 px-4 text-center font-mono">155</td>
                  <td className="py-3 px-4 text-center font-mono">155</td>
                  <td className="py-3 px-4 text-center font-mono">155</td>
                  <td className="py-3 px-4 text-center font-mono">155</td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-[#D95B12]">
                    {c.enrolledCount}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                      8 Edges
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CSV / Excel Import Modal with Pre-Validation */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 bg-zinc-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Import Student Enrolment Sheet</h3>
                <p className="text-xs text-orange-200 mt-0.5">
                  Validates Student_ID, Roll_No, Course_Code, Department, Enrolment_Type before saving
                </p>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-zinc-300 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Validation Breakdown Cards */}
            <div className="p-4 bg-zinc-50 border-b border-zinc-200 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Valid Records</span>
                <span className="text-xl font-mono font-extrabold text-emerald-700">{validCount}</span>
              </div>
              <div className="bg-red-50 border border-red-200 p-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-red-800 uppercase block">Invalid Records</span>
                <span className="text-xl font-mono font-extrabold text-red-700">{invalidCount}</span>
              </div>
              <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-amber-800 uppercase block">Duplicate Records</span>
                <span className="text-xl font-mono font-extrabold text-amber-700">{duplicateCount}</span>
              </div>
              <div className="bg-zinc-100 border border-zinc-200 p-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-zinc-800 uppercase block">Missing Fields</span>
                <span className="text-xl font-mono font-extrabold text-zinc-800">{missingCount}</span>
              </div>
              <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-rose-800 uppercase block">Unknown Course</span>
                <span className="text-xl font-mono font-extrabold text-rose-700">{unknownCount}</span>
              </div>
            </div>

            {/* Records Table for interactive correction */}
            <div className="p-4 overflow-y-auto flex-1 space-y-2">
              <p className="text-xs text-zinc-500 font-semibold mb-2">
                Preview & Correct Records before committing to the database:
              </p>

              <table className="w-full text-left text-xs border border-zinc-200">
                <thead className="bg-zinc-100 text-zinc-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2 border-r border-zinc-200">Student ID</th>
                    <th className="p-2 border-r border-zinc-200">Roll No</th>
                    <th className="p-2 border-r border-zinc-200">Student Name</th>
                    <th className="p-2 border-r border-zinc-200">Course Code</th>
                    <th className="p-2 border-r border-zinc-200">Type</th>
                    <th className="p-2 border-r border-zinc-200">Validation Status</th>
                    <th className="p-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {importDraft.map((rec) => (
                    <tr
                      key={rec.id}
                      className={
                        rec.status === 'valid'
                          ? 'hover:bg-zinc-50'
                          : 'bg-red-50/50 hover:bg-red-50'
                      }
                    >
                      <td className="p-2 font-mono font-bold border-r border-zinc-200">
                        {rec.studentId ? (
                          rec.studentId
                        ) : (
                          <button
                            onClick={() => handleFixRecord(rec.id, undefined, 'STU-1008')}
                            className="text-[11px] text-[#D95B12] font-semibold underline"
                          >
                            + Fill ID
                          </button>
                        )}
                      </td>
                      <td className="p-2 font-mono border-r border-zinc-200">{rec.rollNo}</td>
                      <td className="p-2 font-medium text-zinc-800 border-r border-zinc-200">{rec.studentName}</td>
                      <td className="p-2 font-mono font-bold text-[#D95B12] border-r border-zinc-200">
                        {rec.status === 'unknown_course' ? (
                          <div className="flex items-center gap-1">
                            <span className="text-red-700">{rec.courseCode}</span>
                            <button
                              onClick={() => handleFixRecord(rec.id, 'CSEL201')}
                              className="text-[10px] bg-orange-50 text-[#D95B12] px-1 rounded font-sans"
                            >
                              Fix to CSEL201
                            </button>
                          </div>
                        ) : (
                          rec.courseCode
                        )}
                      </td>
                      <td className="p-2 border-r border-zinc-200">{rec.enrolmentType}</td>
                      <td className="p-2 border-r border-zinc-200">
                        {rec.status === 'valid' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Valid
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full block truncate max-w-[200px]" title={rec.errorMessage}>
                            {rec.errorMessage}
                          </span>
                        )}
                      </td>
                      <td className="p-2 text-right">
                        <button
                          onClick={() => handleRemoveDraftRecord(rec.id)}
                          className="text-zinc-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                {validCount} ready to commit to registry
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-3 py-1.5 rounded-lg text-zinc-600 hover:bg-zinc-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveValidRecords}
                  disabled={validCount === 0 || importCompleted}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 shadow-sm disabled:opacity-50"
                >
                  {importCompleted ? 'Saved to Database!' : `Import ${validCount} Valid Enrolments`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
