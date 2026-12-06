/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  Printer,
  Download,
  GraduationCap,
  Calendar,
  Building2,
  Clock,
  ShieldCheck,
  CheckCircle2,
  User,
  AlertCircle,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

const OFFICIAL_LOGO_URL = '/assets/aistudio/Screenshot_2025-12-14_095321_26e7b1aa.png';

export const PublishedTimetablePortal: React.FC = () => {
  const {
    scheduledExams,
    settings,
    approvalStatus,
    courses,
    students,
    officials,
    setSelectedCourseForModal,
  } = useTimetable();

  const [studentIdQuery, setStudentIdQuery] = useState('2025DADBT10077');
  const [courseFilter, setCourseFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('Artificial Intelligence and Data Science');
  const [semesterFilter, setSemesterFilter] = useState('2nd Year – 1st Semester');

  const normalizedQuery = studentIdQuery.trim().toUpperCase() || '2025DADBT10077';
  const matchedStudent = students.find((s) => s.regNumber.toUpperCase() === normalizedQuery) || students[0];

  const studentInfo = {
    regNumber: matchedStudent?.regNumber || normalizedQuery,
    name: matchedStudent?.name || 'GANDIKOTA SAI SIRI SUDHEERGA',
    department: matchedStudent?.department || 'Artificial Intelligence and Data Science',
    program: 'B.Tech Regular',
    yearSemester: 'II Year - I Semester',
    section: matchedStudent?.section || 'DAIBTI Section 02',
    hallTicketNo: `HT-2026-${matchedStudent?.regNumber || normalizedQuery}`,
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Search & Student Filter Panel (no-print) */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
                Official Published Examination Timetable & Admit Card
              </h2>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-300">
                {approvalStatus === 'Published' ? 'Official Published Schedule' : 'Official Approved Timetable'}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              VASIREDDY VENKATADRI INTERNATIONAL TECHNOLOGICAL UNIVERSITY, NAMBUR · Class Timetable & Hall Allocations
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadPDF}
              className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#F37021] shadow-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={handlePrint}
              className="py-2.5 px-3.5 rounded-xl text-xs font-bold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Timetable</span>
            </button>
          </div>
        </div>

        {/* Filter Form Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs">
          <div>
            <label className="block font-semibold text-zinc-700 mb-1">Student Registration No.</label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="e.g. 2025DADBT10077"
                value={studentIdQuery}
                onChange={(e) => setStudentIdQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-300 font-mono text-zinc-900 uppercase font-bold focus:outline-none focus:ring-2 focus:ring-[#F37021]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 mb-1">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full p-2 rounded-xl border border-zinc-300 bg-white text-zinc-900"
            >
              <option value="Artificial Intelligence and Data Science">AI & Data Science (CAD)</option>
              <option value="Computer Science & Engineering">Computer Science & Engg</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 mb-1">Academic Year / Sem</label>
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="w-full p-2 rounded-xl border border-zinc-300 bg-white text-zinc-900"
            >
              <option value="2nd Year – 1st Semester">2nd Year – 1st Semester (2026–27)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-zinc-700 mb-1">Course Filter</label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full p-2 rounded-xl border border-zinc-300 bg-white text-zinc-900"
            >
              <option value="All">All Registered Courses (9)</option>
              {courses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} - {c.name || 'Unmapped'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Official Timetable Document Card */}
      <div className="bg-white rounded-2xl border-2 border-zinc-300 shadow-lg p-6 sm:p-8 print-full-width">
        {/* Exact Reference University Header */}
        <div className="text-center pb-5 border-b-2 border-zinc-900">
          <div className="flex items-center justify-center gap-3 mb-1.5">
            <div className="bg-white rounded-xl border border-zinc-200 px-2.5 py-1.5 shrink-0">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="VVIT University Logo"
                className="h-11 w-auto object-contain"
              />
            </div>
            <div className="text-left">
              <h1 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight leading-tight uppercase">
                {officials.universityFullName}
              </h1>
              <p className="text-xs font-bold text-[#D95B12] tracking-wider uppercase">
                DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND DATA SCIENCE
              </p>
            </div>
          </div>
          
          <div className="mt-3 inline-block px-5 py-1 rounded-full bg-zinc-900 text-white text-xs font-black uppercase tracking-wider">
            CLASS TIMETABLE — SEMESTER END EXAMINATIONS
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-[11px] font-semibold text-zinc-700 border-t border-zinc-200 pt-2">
            <div>
              <span className="text-zinc-400 uppercase text-[9px] block">Academic Year</span>
              <span className="text-zinc-900 font-bold">{officials.academicYear}</span>
            </div>
            <div>
              <span className="text-zinc-400 uppercase text-[9px] block">Section & Cohort</span>
              <span className="text-[#D95B12] font-bold">{officials.section}</span>
            </div>
            <div>
              <span className="text-zinc-400 uppercase text-[9px] block">Semester</span>
              <span className="text-zinc-900 font-bold">{officials.semesterYear}</span>
            </div>
            <div>
              <span className="text-zinc-400 uppercase text-[9px] block">Examination Block</span>
              <span className="text-zinc-900 font-bold">{officials.block}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 mt-2 text-[11px] text-zinc-500 font-mono">
            <span>Prof In-Charge: <strong className="text-zinc-800">{officials.profInCharge}</strong></span>
            <span>•</span>
            <span>Scholar: <strong className="text-zinc-800">{officials.scholar}</strong></span>
            <span>•</span>
            <span>Effective From: <strong className="text-zinc-800">{officials.effectiveFrom}</strong></span>
          </div>
        </div>

        {/* Candidate Credentials Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-5 p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
          <div className="space-y-1">
            <p className="text-zinc-500 font-semibold uppercase text-[10px]">Candidate Name</p>
            <p className="font-bold text-zinc-900 text-sm">{studentInfo.name}</p>
            <p className="text-[11px] text-zinc-500">{studentInfo.section}</p>
          </div>

          <div className="space-y-1">
            <p className="text-zinc-500 font-semibold uppercase text-[10px]">Hall Ticket / Reg. No.</p>
            <p className="font-mono font-extrabold text-[#D95B12] text-base">{studentInfo.regNumber}</p>
            <p className="text-[11px] text-zinc-500 font-mono">{studentInfo.hallTicketNo}</p>
          </div>

          <div className="space-y-1">
            <p className="text-zinc-500 font-semibold uppercase text-[10px]">Department & Session</p>
            <p className="font-bold text-zinc-900">CAD • {studentInfo.department}</p>
            <p className="text-[11px] text-zinc-500">{officials.examPeriod}</p>
          </div>
        </div>

        {/* Examination Schedule Table with Course Faculty & Hall */}
        <div className="overflow-x-auto my-5">
          <table className="w-full text-left text-xs border border-zinc-300">
            <thead className="bg-zinc-100 border-b border-zinc-300 text-zinc-800 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-2.5 border-r border-zinc-300">Date</th>
                <th className="py-2.5 px-2.5 border-r border-zinc-300">Day</th>
                <th className="py-2.5 px-2 border-r border-zinc-300 text-center">Session</th>
                <th className="py-2.5 px-2.5 border-r border-zinc-300">Timings</th>
                <th className="py-2.5 px-2.5 border-r border-zinc-300">Course Code</th>
                <th className="py-2.5 px-3 border-r border-zinc-300">Subject Title</th>
                <th className="py-2.5 px-3 border-r border-zinc-300">Course Faculty</th>
                <th className="py-2.5 px-2.5 border-r border-zinc-300">Allotted Hall</th>
                <th className="py-2.5 px-2.5 text-center">Invigilator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {scheduledExams
                .filter((e) => courseFilter === 'All' || e.courseCode === courseFilter)
                .map((exam, i) => {
                  const matchedCourse = courses.find((c) => c.code === exam.courseCode);
                  const facultyName = exam.facultyName || matchedCourse?.facultyName || 'Faculty Member';
                  const primaryHall = exam.allocatedRooms[i % exam.allocatedRooms.length]?.roomNumber || 'UHB2-118';
                  const invigilator = exam.invigilators[0]?.facultyName || facultyName;

                  return (
                    <tr
                      key={exam.id}
                      onClick={() => {
                        if (matchedCourse) setSelectedCourseForModal(matchedCourse);
                      }}
                      className="hover:bg-orange-50/70 transition-colors cursor-pointer group"
                    >
                      <td className="py-2.5 px-2.5 font-mono font-bold text-zinc-900 border-r border-zinc-200 whitespace-nowrap">
                        {exam.date}
                      </td>
                      <td className="py-2.5 px-2.5 text-zinc-700 border-r border-zinc-200 whitespace-nowrap">
                        {exam.dayName}
                      </td>
                      <td className="py-2.5 px-2 font-bold border-r border-zinc-200 text-center whitespace-nowrap">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            exam.session === 'FN' ? 'bg-orange-50 text-[#D95B12]' : 'bg-zinc-100 text-zinc-800'
                          }`}
                        >
                          {exam.session}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-[11px] border-r border-zinc-200 whitespace-nowrap">
                        {exam.startTime} – {exam.endTime}
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-extrabold text-[#D95B12] border-r border-zinc-200 whitespace-nowrap group-hover:underline">
                        {exam.courseCode}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-zinc-800 border-r border-zinc-200">
                        {exam.courseName}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-zinc-700 border-r border-zinc-200 whitespace-nowrap">
                        {facultyName}
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-zinc-900 border-r border-zinc-200 whitespace-nowrap">
                        {primaryHall}
                      </td>
                      <td className="py-2.5 px-2.5 text-zinc-600 text-[11px] whitespace-nowrap">
                        {invigilator}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Instructions to Candidates */}
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-700 space-y-1 mb-6">
          <p className="font-bold text-zinc-900 uppercase">Important Candidate Instructions:</p>
          <ul className="list-disc list-inside space-y-0.5 text-zinc-600 pl-1">
            <li>Candidates must occupy their allotted examination desks in <strong>{officials.block}</strong> 15 minutes prior to commencement.</li>
            <li>No candidate will be admitted into the examination hall after 09:30 AM (FN) / 01:30 PM (AN).</li>
            <li>Possession of mobile phones, smart devices, or unapproved reference chits constitutes examination malpractice.</li>
            <li>Admit card must be produced on demand along with the official VVIT Student Identity Card.</li>
          </ul>
        </div>

        {/* 4 Official Institutional Signatures */}
        <div className="pt-6 border-t-2 border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
          {/* Signatory 1 */}
          <div className="space-y-1">
            <div className="h-10 flex items-center justify-center font-bold text-zinc-800 text-xs">
              ({officials.timetableInCharge})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              Timetable In-Charge
            </p>
            <p className="text-[10px] text-zinc-500">Exam Scheduling Committee</p>
          </div>

          {/* Signatory 2 */}
          <div className="space-y-1">
            <div className="h-10 flex items-center justify-center font-bold text-zinc-800 text-xs">
              ({officials.hodName})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              {officials.hodDesignation}
            </p>
            <p className="text-[10px] text-zinc-500">Department of AI & DS</p>
          </div>

          {/* Signatory 3 */}
          <div className="space-y-1">
            <div className="h-10 flex items-center justify-center font-bold text-zinc-800 text-xs">
              ({officials.deanAcademics})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              Dean of Academics
            </p>
            <p className="text-[10px] text-zinc-500">Academic Affairs & Curriculum</p>
          </div>

          {/* Signatory 4 */}
          <div className="space-y-1">
            <div className="h-10 flex items-center justify-center font-bold text-zinc-800 text-xs">
              ({officials.registrar})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              Registrar
            </p>
            <p className="text-[10px] text-zinc-500">VVIT University Administration</p>
          </div>
        </div>
      </div>
    </div>
  );
};
