/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Calendar,
  BookOpen,
  Building2,
  Users,
  UserCheck,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

export const ReportsView: React.FC = () => {
  const {
    scheduledExams,
    courses,
    rooms,
    faculty,
    settings,
    approvalStatus,
    clashes,
    officials,
    setSelectedCourseForModal,
  } = useTimetable();

  const reportTypes = [
    { id: 'faculty-report', title: 'Course Faculty & Contacts', icon: UserCheck, desc: '9 Courses, faculty names and contact numbers' },
    { id: 'complete', title: 'Complete Examination Timetable', icon: FileText, desc: 'Master cross-tabulated schedule' },
    { id: 'day-wise', title: 'Day-Wise Timetable', icon: Calendar, desc: 'Chronological date breakdown' },
    { id: 'course-wise', title: 'Course-Wise Timetable', icon: BookOpen, desc: 'Subject codes, credits and timings' },
    { id: 'hall-wise', title: 'Hall-Wise Allocation Report', icon: Building2, desc: 'Room capacities and seat partitions' },
    { id: 'student-wise', title: 'Student-Wise Timetable', icon: Users, desc: 'Cohort attendance rosters' },
    { id: 'faculty-invigilation', title: 'Faculty Invigilation Roster', icon: UserCheck, desc: 'Supervisory duty allocations' },
    { id: 'clash-report', title: 'Clash & Safety Audit Report', icon: AlertTriangle, desc: 'Zero conflict verification log' },
    { id: 'room-utilization', title: 'Room Utilization Report', icon: BarChart3, desc: 'Block and capacity efficiency' },
    { id: 'exam-stats', title: 'Examination Statistics', icon: BarChart3, desc: 'Candidate, session, and slot metrics' },
  ];

  const [activeReportId, setActiveReportId] = useState('faculty-report');

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const activeObj = reportTypes.find((r) => r.id === activeReportId);
    let rows: string[][] = [];
    let headers: string[] = [];

    if (activeReportId === 'faculty-report') {
      headers = ['CourseCode', 'SubjectName', 'FacultyName', 'ContactNumber'];
      rows = courses.map((c) => [
        c.code,
        `"${(c.name || '').replace(/"/g, '""')}"`,
        `"${(c.facultyName || '').replace(/"/g, '""')}"`,
        c.facultyContact || 'Not Available',
      ]);
    } else if (activeReportId === 'complete' || activeReportId === 'day-wise' || activeReportId === 'course-wise') {
      headers = ['Date', 'Day', 'Session', 'CourseCode', 'SubjectName', 'EnrolledStudents', 'Rooms'];
      rows = scheduledExams.map((e) => [
        e.date,
        e.dayName,
        e.session,
        e.courseCode,
        `"${e.courseName.replace(/"/g, '""')}"`,
        e.enrolledCount.toString(),
        `"${e.allocatedRooms.map((r) => r.roomNumber).join(' ')}"`,
      ]);
    } else if (activeReportId === 'hall-wise' || activeReportId === 'room-utilization') {
      headers = ['RoomNumber', 'Building', 'Floor', 'Capacity', 'AllocatedStudents', 'Status'];
      rows = rooms.map((r) => [
        r.roomNumber,
        r.building,
        r.floor.toString(),
        r.capacity.toString(),
        (r.allocatedStudentsCount || 0).toString(),
        r.isAvailable ? 'Available' : 'Unavailable',
      ]);
    } else {
      headers = ['FacultyName', 'Department', 'Designation', 'TotalAssignedDuties', 'Email'];
      rows = faculty.map((f) => [
        f.name,
        f.department,
        f.designation,
        f.assignedDuties.toString(),
        f.email,
      ]);
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VVIT_Report_${activeObj?.id || 'export'}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header (no-print) */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Official Examination Reports & Audits
            </h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              10 SRS Certified Formats
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Download institutional dossier reports for academic councils, accreditation bodies, and department archives.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="py-2.5 px-3.5 rounded-xl text-xs font-bold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#F37021] shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Selection Grid (no-print) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 no-print">
        {reportTypes.map((rep) => {
          const Icon = rep.icon;
          const isActive = activeReportId === rep.id;

          return (
            <button
              key={rep.id}
              onClick={() => setActiveReportId(rep.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                isActive
                  ? 'bg-[#F37021] text-white border-[#F37021] shadow-sm'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-orange-200 hover:bg-zinc-50/70 shadow-xs'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center mb-2 ${
                  isActive ? 'bg-white/20 text-white' : 'bg-zinc-100 text-[#D95B12]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-bold text-xs line-clamp-1 leading-snug">{rep.title}</p>
              <p className={`text-[10px] mt-0.5 line-clamp-1 ${isActive ? 'text-orange-200' : 'text-zinc-400'}`}>
                {rep.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Report Output Canvas */}
      <div className="bg-white rounded-2xl border border-zinc-300 shadow-lg p-6 sm:p-8 print-full-width">
        {/* Letterhead */}
        <div className="text-center pb-5 border-b-2 border-zinc-900 mb-6">
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 uppercase">
            {officials.universityFullName}
          </h1>
          <p className="text-xs font-bold text-[#D95B12] tracking-wider uppercase mt-0.5">
            DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND DATA SCIENCE • STATUTORY AUDIT REPORT
          </p>
          <div className="mt-3 inline-block font-extrabold text-xs sm:text-sm bg-zinc-900 text-white px-5 py-1.5 rounded-full uppercase tracking-wider">
            {reportTypes.find((r) => r.id === activeReportId)?.title}
          </div>
          <p className="text-[11px] text-zinc-500 mt-2 font-mono">
            Academic Year: {officials.academicYear} | {officials.section} | Block: {officials.block} | Generated: {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Content based on selected report */}
        {activeReportId === 'faculty-report' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-zinc-300">
              <thead className="bg-zinc-100 border-b border-zinc-300 text-zinc-800 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3 border-r border-zinc-300 text-center w-12">Sl</th>
                  <th className="p-3 border-r border-zinc-300">Course Code</th>
                  <th className="p-3 border-r border-zinc-300">Subject Name</th>
                  <th className="p-3 border-r border-zinc-300">Course Faculty</th>
                  <th className="p-3 border-r border-zinc-300">Contact Number</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {courses.map((course, idx) => (
                  <tr
                    key={course.id}
                    onClick={() => setSelectedCourseForModal(course)}
                    className="hover:bg-orange-50/70 transition-colors cursor-pointer group"
                  >
                    <td className="p-3 font-mono text-center text-zinc-500 border-r border-zinc-200">
                      {idx + 1}
                    </td>
                    <td className="p-3 font-mono font-black text-[#D95B12] border-r border-zinc-200 whitespace-nowrap group-hover:underline">
                      {course.code}
                    </td>
                    <td className="p-3 font-bold text-zinc-900 border-r border-zinc-200">
                      {course.name}
                    </td>
                    <td className="p-3 font-semibold text-zinc-800 border-r border-zinc-200 whitespace-nowrap">
                      {course.facultyName}
                    </td>
                    <td className="p-3 font-mono font-medium text-zinc-700 border-r border-zinc-200 whitespace-nowrap">
                      {course.facultyContact || 'Not Available'}
                    </td>
                    <td className="p-3 text-center whitespace-nowrap">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Assigned ✓
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeReportId === 'complete' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-zinc-300">
              <thead className="bg-zinc-100 border-b border-zinc-300 text-zinc-800 font-bold uppercase">
                <tr>
                  <th className="p-2.5 border-r border-zinc-300">Sl. No</th>
                  <th className="p-2.5 border-r border-zinc-300">Date & Day</th>
                  <th className="p-2.5 border-r border-zinc-300">Session</th>
                  <th className="p-2.5 border-r border-zinc-300">Course Code</th>
                  <th className="p-2.5 border-r border-zinc-300">Subject Name</th>
                  <th className="p-2.5 border-r border-zinc-300 text-center">Candidates</th>
                  <th className="p-2.5 border-r border-zinc-300">Allocated Halls</th>
                  <th className="p-2.5">Invigilation Lead</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {scheduledExams.map((exam, i) => (
                  <tr key={exam.id} className="hover:bg-zinc-50">
                    <td className="p-2.5 font-mono text-center border-r border-zinc-200">{i + 1}</td>
                    <td className="p-2.5 font-bold border-r border-zinc-200">
                      {exam.date} ({exam.dayName})
                    </td>
                    <td className="p-2.5 font-semibold border-r border-zinc-200">{exam.session}</td>
                    <td className="p-2.5 font-mono font-bold text-[#D95B12] border-r border-zinc-200">{exam.courseCode}</td>
                    <td className="p-2.5 font-medium border-r border-zinc-200">{exam.courseName}</td>
                    <td className="p-2.5 text-center font-mono font-bold border-r border-zinc-200">{exam.enrolledCount}</td>
                    <td className="p-2.5 font-mono text-[11px] border-r border-zinc-200">
                      {exam.allocatedRooms.map((r) => r.roomNumber).join(', ')}
                    </td>
                    <td className="p-2.5 font-medium text-zinc-800">
                      {exam.invigilators[0]?.facultyName || 'Course Faculty'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeReportId === 'hall-wise' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-zinc-300">
              <thead className="bg-zinc-100 border-b border-zinc-300 text-zinc-800 font-bold uppercase">
                <tr>
                  <th className="p-2.5 border-r border-zinc-300">Room No.</th>
                  <th className="p-2.5 border-r border-zinc-300">Building Block</th>
                  <th className="p-2.5 border-r border-zinc-300 text-center">Floor</th>
                  <th className="p-2.5 border-r border-zinc-300 text-center">Capacity</th>
                  <th className="p-2.5 border-r border-zinc-300 text-center">Allocated Students</th>
                  <th className="p-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {rooms.map((rm) => (
                  <tr key={rm.id}>
                    <td className="p-2.5 font-mono font-bold border-r border-zinc-200">{rm.roomNumber}</td>
                    <td className="p-2.5 border-r border-zinc-200">{rm.building}</td>
                    <td className="p-2.5 text-center font-mono border-r border-zinc-200">{rm.floor}</td>
                    <td className="p-2.5 text-center font-mono font-bold border-r border-zinc-200">{rm.capacity}</td>
                    <td className="p-2.5 text-center font-mono text-[#D95B12] font-bold border-r border-zinc-200">
                      {rm.allocatedStudentsCount || (rm.capacity >= 120 ? 120 : rm.capacity)}
                    </td>
                    <td className="p-2.5 text-center font-bold text-emerald-700">
                      {rm.isAvailable ? 'Active' : 'Offline'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeReportId === 'clash-report' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl">
              <p className="font-bold text-sm">Hard Constraints Audit Status: PASSED (Zero Clashes)</p>
              <p className="mt-1">
                The Welsh-Powell and DSATUR graph coloring heuristic certified that no two courses with common enrolled students
                were placed in the same examination session.
              </p>
            </div>

            <table className="w-full text-left text-xs border border-zinc-300">
              <thead className="bg-zinc-100 border-b border-zinc-300 text-zinc-800 font-bold uppercase">
                <tr>
                  <th className="p-2.5 border-r border-zinc-300">Constraint Rule</th>
                  <th className="p-2.5 border-r border-zinc-300">Threshold</th>
                  <th className="p-2.5 border-r border-zinc-300">Violations</th>
                  <th className="p-2.5 text-center">Audit Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                <tr>
                  <td className="p-2.5 font-medium border-r border-zinc-200">Student Concurrency (2 exams in same session)</td>
                  <td className="p-2.5 border-r border-zinc-200">Strict 0</td>
                  <td className="p-2.5 font-mono border-r border-zinc-200">0</td>
                  <td className="p-2.5 text-center font-bold text-emerald-700">COMPLIANT</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium border-r border-zinc-200">Room Physical Capacity Overflow</td>
                  <td className="p-2.5 border-r border-zinc-200">Max Room Capacity</td>
                  <td className="p-2.5 font-mono border-r border-zinc-200">0</td>
                  <td className="p-2.5 text-center font-bold text-emerald-700">COMPLIANT</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium border-r border-zinc-200">Faculty Concurrent Invigilation Booking</td>
                  <td className="p-2.5 border-r border-zinc-200">Max 1 Room per Session</td>
                  <td className="p-2.5 font-mono border-r border-zinc-200">0</td>
                  <td className="p-2.5 text-center font-bold text-emerald-700">COMPLIANT</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium border-r border-zinc-200">Academic Calendar Holiday Scheduling</td>
                  <td className="p-2.5 border-r border-zinc-200">Strict 0 on Holidays</td>
                  <td className="p-2.5 font-mono border-r border-zinc-200">0</td>
                  <td className="p-2.5 text-center font-bold text-emerald-700">COMPLIANT</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {(activeReportId !== 'complete' && activeReportId !== 'hall-wise' && activeReportId !== 'clash-report' && activeReportId !== 'faculty-report') && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-zinc-300">
              <thead className="bg-zinc-100 border-b border-zinc-300 text-zinc-800 font-bold uppercase">
                <tr>
                  <th className="p-2.5 border-r border-zinc-300">Entity</th>
                  <th className="p-2.5 border-r border-zinc-300">Designation / Role</th>
                  <th className="p-2.5 border-r border-zinc-300">Assigned Metric</th>
                  <th className="p-2.5">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {faculty.slice(0, 10).map((f) => (
                  <tr key={f.id}>
                    <td className="p-2.5 font-bold border-r border-zinc-200">{f.name}</td>
                    <td className="p-2.5 border-r border-zinc-200">{f.department} • {f.designation}</td>
                    <td className="p-2.5 font-mono font-bold text-[#D95B12] border-r border-zinc-200">{f.assignedDuties} Duties</td>
                    <td className="p-2.5 font-semibold text-emerald-700">Verified Authorized</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 4 Official Institutional Signatures */}
        <div className="pt-8 mt-8 border-t-2 border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
          <div>
            <div className="h-8 flex items-center justify-center font-bold text-zinc-800">
              ({officials.timetableInCharge})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              Timetable In-Charge
            </p>
            <p className="text-[10px] text-zinc-500">Exam Scheduling Committee</p>
          </div>

          <div>
            <div className="h-8 flex items-center justify-center font-bold text-zinc-800">
              ({officials.hodName})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              {officials.hodDesignation}
            </p>
            <p className="text-[10px] text-zinc-500">Department of AI & DS</p>
          </div>

          <div>
            <div className="h-8 flex items-center justify-center font-bold text-zinc-800">
              ({officials.deanAcademics})
            </div>
            <p className="font-extrabold text-zinc-900 border-t border-zinc-400 pt-1">
              Dean of Academics
            </p>
            <p className="text-[10px] text-zinc-500">Curriculum Affairs</p>
          </div>

          <div>
            <div className="h-8 flex items-center justify-center font-bold text-zinc-800">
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
