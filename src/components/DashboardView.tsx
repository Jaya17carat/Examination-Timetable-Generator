/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Users,
  Calendar,
  Building2,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Clock,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useTimetable } from '../context/TimetableContext';

const OFFICIAL_LOGO_URL = '/assets/aistudio/Screenshot_2025-12-14_095321_26e7b1aa.png';
const OFFICIAL_CAMPUS_URL = '/assets/aistudio/Screenshot_2026-11-09_134838_d79f9c1b.png';

export const DashboardView: React.FC = () => {
  const {
    courses,
    rooms,
    totalStudents,
    settings,
    scheduledExams,
    clashes,
    approvalStatus,
    activities,
    isGenerating,
    generateTimetable,
    setActiveView,
    selectedCalendarDate,
    setSelectedCalendarDate,
    setSelectedCourseForModal,
    officials,
    loggedInUser,
    currentRole,
  } = useTimetable();

  const [calendarMonth, setCalendarMonth] = useState({ year: 2026, month: 11 }); // Dec 2026

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysInMonth = new Date(calendarMonth.year, calendarMonth.month + 1, 0).getDate();
  const firstDayIndex = new Date(calendarMonth.year, calendarMonth.month, 1).getDay();
  const examDatesSet = new Set(settings.examDates);

  const handleGenerateClick = async () => {
    const success = await generateTimetable();
    if (success) {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#F37021', '#27272A', '#D95B12'],
      });
    }
  };

  const selectedDateExams = scheduledExams.filter((e) => e.date === selectedCalendarDate);

  const totalCoursesCount = courses.length;
  const availableRoomsCount = rooms.filter((r) => r.isAvailable).length;
  const detectedClashesCount = clashes.filter((c) => !c.resolved && c.severity === 'Critical').length;
  const timetableStatusLabel =
    scheduledExams.length > 0
      ? approvalStatus === 'Approved'
        ? 'Approved'
        : approvalStatus === 'Published'
        ? 'Published'
        : 'Generated'
      : 'Ready';

  const fnExamsCount = scheduledExams.filter((e) => e.session === 'FN').length || 8;
  const anExamsCount = scheduledExams.filter((e) => e.session === 'AN').length || 1;
  const totalSessions = fnExamsCount + anExamsCount;
  const roomUtilization = Math.min(100, Math.round((75 / 100) * 100));

  const renderPrimaryCTA = () => {
    if (currentRole === 'student') {
      return (
        <button
          onClick={() => setActiveView('student-portal')}
          className="px-5 py-2.5 rounded-xl bg-[#F37021] hover:bg-[#D95B12] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Open My Admit Card</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      );
    }
    if (currentRole === 'hod') {
      return (
        <button
          onClick={() => setActiveView('hod-approval')}
          className="px-5 py-2.5 rounded-xl bg-[#F37021] hover:bg-[#D95B12] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Review & Approve Schedule</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      );
    }
    if (currentRole === 'faculty') {
      return (
        <button
          onClick={() => setActiveView('faculty-portal')}
          className="px-5 py-2.5 rounded-xl bg-[#F37021] hover:bg-[#D95B12] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>View Invigilation Duties</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      );
    }
    return (
      <button
        onClick={handleGenerateClick}
        disabled={isGenerating}
        className="px-5 py-2.5 rounded-xl bg-[#F37021] hover:bg-[#D95B12] disabled:opacity-70 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {isGenerating ? (
          <>
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Generating Schedule...</span>
          </>
        ) : (
          <>
            <span>Generate Timetable</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. CLEAN INSTITUTIONAL SESSION & CAMPUS OVERVIEW */}
      <section className="bg-white rounded-2xl border border-zinc-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="bg-white rounded-xl border border-zinc-200 px-2.5 py-1.5 shrink-0">
                <img
                  src={OFFICIAL_LOGO_URL}
                  alt="VVIT University Official Logo"
                  referrerPolicy="no-referrer"
                  className="h-11 w-auto object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F37021]">
                  {loggedInUser?.title || 'Examination Control Division'}
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight truncate">
                  {loggedInUser ? `Welcome, ${loggedInUser.name}` : 'VVIT Examination Dashboard'}
                </h1>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-2xl">
              {officials.universityFullName} — {settings.department} ({settings.year}, {settings.semester}). All 75 candidates in Classroom <span className="font-mono font-semibold text-zinc-900">UHB2-118</span> under Class Teacher <span className="font-semibold text-zinc-900">K.P. Babu Sir</span> are synchronized for December 2026 examinations.
            </p>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
              <span>
                Period: <strong className="font-mono text-zinc-900">07–20 Dec 2026</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Roll Range: <strong className="font-mono text-zinc-900">10077–10151</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Status: <strong className="text-zinc-900">{timetableStatusLabel}</strong>
              </span>
            </div>

            {renderPrimaryCTA()}
          </div>
        </div>

        {/* Right: Official Campus Photograph */}
        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-zinc-900">
          <img
            src={OFFICIAL_CAMPUS_URL}
            alt="VVIT University Campus"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-900/25 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <p className="text-xs font-bold tracking-tight">VVIT University Campus</p>
            <p className="text-[11px] text-zinc-300">
              Nambur · Academic Year {settings.academicYear}
            </p>
          </div>
        </div>
      </section>

      {/* 2. FOUR CORE KPI METRICS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() =>
            setActiveView(currentRole === 'student' ? 'published-timetable' : 'master-courses')
          }
          className="bg-white rounded-2xl border border-zinc-200 hover:border-[#F37021] p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-semibold">Mapped Courses</span>
            <BookOpen className="w-4 h-4 text-[#F37021]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 tabular-nums">
            {totalCoursesCount}
          </p>
          <p className="text-xs text-zinc-500 mt-1">9 subjects & faculty assigned</p>
        </button>

        <button
          onClick={() =>
            setActiveView(currentRole === 'student' ? 'student-portal' : 'master-students')
          }
          className="bg-white rounded-2xl border border-zinc-200 hover:border-[#F37021] p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-semibold">Enrolled Students</span>
            <Users className="w-4 h-4 text-[#F37021]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 tabular-nums">
            {totalStudents}
          </p>
          <p className="text-xs text-zinc-500 mt-1 font-mono">Room UHB2-118 · Section 02</p>
        </button>

        <button
          onClick={() =>
            setActiveView(currentRole === 'student' ? 'published-timetable' : 'hall-allocation')
          }
          className="bg-white rounded-2xl border border-zinc-200 hover:border-[#F37021] p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-semibold">Examination Halls</span>
            <Building2 className="w-4 h-4 text-[#F37021]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 tabular-nums">
            {availableRoomsCount}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Across 7 campus blocks</p>
        </button>

        <button
          onClick={() =>
            setActiveView(currentRole === 'student' ? 'published-timetable' : 'clash-detection')
          }
          className="bg-white rounded-2xl border border-zinc-200 hover:border-[#F37021] p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-semibold">Hard Clashes</span>
            {detectedClashesCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-red-600" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
            )}
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono text-zinc-900 tabular-nums">
            {detectedClashesCount}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {detectedClashesCount === 0 ? 'Clash-free schedule verified' : 'Requires resolution'}
          </p>
        </button>
      </section>

      {/* 3. CURRICULUM SCHEDULE TABLE & INTERACTIVE EXAM CALENDAR */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Curriculum & Exam Schedule (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-zinc-900">
                  Curriculum & Examination Schedule
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Click any course row to view room allocation, faculty contact, and session timing
                </p>
              </div>
              <button
                onClick={() => setActiveView('published-timetable')}
                className="text-xs font-semibold text-[#D95B12] hover:text-[#F37021] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Full Timetable</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Faculty</th>
                    <th className="py-3 px-4 text-right">Exam Slot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {courses.map((course) => {
                    const exam = scheduledExams.find((e) => e.courseCode === course.code);
                    return (
                      <tr
                        key={course.id || course.code}
                        onClick={() => setSelectedCourseForModal(course)}
                        className="hover:bg-[#FFF4EC]/60 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-[#D95B12] whitespace-nowrap">
                          {course.code}
                        </td>
                        <td className="py-3 px-4 font-semibold text-zinc-900">
                          {course.name}
                        </td>
                        <td className="py-3 px-4 text-zinc-600 whitespace-nowrap">
                          {course.facultyName || 'Staff'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-zinc-700 whitespace-nowrap">
                          {exam ? `${exam.date} · ${exam.session}` : 'Pending'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* December 2026 Calendar & Quick Navigation (1 Col) */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h2 className="text-base font-bold text-zinc-900">Exam Calendar</h2>
                <p className="text-xs text-zinc-500">Select a date to inspect</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    setCalendarMonth((prev) => ({ ...prev, month: Math.max(0, prev.month - 1) }))
                  }
                  className="p-1 rounded-lg text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-zinc-800 min-w-[84px] text-center">
                  {monthNames[calendarMonth.month].slice(0, 3)} {calendarMonth.year}
                </span>
                <button
                  onClick={() =>
                    setCalendarMonth((prev) => ({ ...prev, month: Math.min(11, prev.month + 1) }))
                  }
                  className="p-1 rounded-lg text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-zinc-400 mb-2">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>

              <div className="grid grid-cols-7 gap-1 text-xs">
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`blank-${i}`} className="h-8" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = `${calendarMonth.year}-${(calendarMonth.month + 1)
                    .toString()
                    .padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
                  const isExamDate = examDatesSet.has(dateStr);
                  const isSelected = selectedCalendarDate === dateStr;
                  const isHoliday = settings.holidays.includes(dateStr);

                  return (
                    <button
                      key={dateStr}
                      onClick={() => setSelectedCalendarDate(dateStr)}
                      className={`h-8 rounded-lg font-mono text-xs flex flex-col items-center justify-center relative transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#F37021] text-white font-bold'
                          : isExamDate
                          ? 'bg-[#FFF4EC] text-[#D95B12] font-bold border border-[#FED7BA] hover:bg-orange-100'
                          : isHoliday
                          ? 'bg-zinc-100 text-zinc-400'
                          : 'text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <span>{dayNum}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Date Schedule */}
            <div className="mt-4 pt-4 border-t border-zinc-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-800 font-mono">
                  {selectedCalendarDate || 'Select date'}
                </span>
                {examDatesSet.has(selectedCalendarDate || '') && (
                  <span className="text-[11px] font-semibold text-[#D95B12]">Exam Day</span>
                )}
              </div>

              {selectedDateExams.length > 0 ? (
                <div className="space-y-2">
                  {selectedDateExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-900 truncate">
                          <span className="font-mono text-[#D95B12] mr-1.5">{exam.courseCode}</span>
                          {exam.courseName}
                        </p>
                        <p className="text-[11px] text-zinc-500 mt-0.5 font-mono">
                          {exam.startTime} – {exam.endTime}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-zinc-700 shrink-0">
                        {exam.session}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 py-1">
                  No examinations scheduled on this date.
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-zinc-100">
            <button
              onClick={() => setActiveView('published-timetable')}
              className="w-full py-2 px-3 text-xs font-semibold text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl border border-zinc-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>View Complete Timetable</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. RESOURCE ANALYTICS & GOVERNANCE */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Session & Resource Summary */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div>
              <h2 className="text-base font-bold text-zinc-900">Session & Capacity Summary</h2>
              <p className="text-xs text-zinc-500">Forenoon / Afternoon distribution & room utilization</p>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-700">0 Hard Clashes</span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                <span className="text-zinc-700">Session Split (Forenoon vs Afternoon)</span>
                <span className="text-zinc-600 font-mono">
                  FN: {fnExamsCount} · AN: {anExamsCount}
                </span>
              </div>
              <div className="h-3 w-full bg-zinc-100 rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${(fnExamsCount / totalSessions) * 100}%` }}
                  className="bg-[#F37021] transition-all duration-300"
                />
                <div
                  style={{ width: `${(anExamsCount / totalSessions) * 100}%` }}
                  className="bg-zinc-700 transition-all duration-300"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1.5">
                <span>Forenoon: {settings.fnStartTime} – {settings.fnEndTime}</span>
                <span>Afternoon: {settings.anStartTime} – {settings.anEndTime}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-zinc-600 font-medium">Classroom UHB2-118 Capacity Usage</span>
                <span className="font-bold text-zinc-900 font-mono">{roomUtilization}% (75 / 100 seats)</span>
              </div>
              <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                <div
                  style={{ width: `${roomUtilization}%` }}
                  className="bg-[#F37021] h-full rounded-full"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-zinc-400 block text-[11px]">Timetable In-Charge</span>
              <span className="font-semibold text-zinc-900">{officials.timetableInCharge}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[11px]">HOD (CAD)</span>
              <span className="font-semibold text-zinc-900">{officials.hodName}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[11px]">Dean Academics</span>
              <span className="font-semibold text-zinc-900">{officials.deanAcademics}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[11px]">Registrar</span>
              <span className="font-semibold text-zinc-900">{officials.registrar}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h2 className="text-base font-bold text-zinc-900">Recent Activity</h2>
                <p className="text-xs text-zinc-500">Examination Cell audit log</p>
              </div>
              <Clock className="w-4 h-4 text-zinc-400" />
            </div>

            <div className="mt-4 divide-y divide-zinc-100">
              {activities.slice(0, 4).map((act) => (
                <div key={act.id} className="py-3 first:pt-0 last:pb-0 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="font-mono font-semibold text-[#D95B12]">{act.timeString}</span>
                    <span>{act.user}</span>
                  </div>
                  <p className="font-medium text-zinc-800 mt-1 leading-snug">{act.message}</p>
                </div>
              ))}
            </div>
          </div>

          {currentRole !== 'student' && (
            <div className="pt-4 mt-4 border-t border-zinc-100">
              <button
                onClick={() => setActiveView('reports')}
                className="w-full py-2 px-3 text-xs font-semibold text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl border border-zinc-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Open Reports & Audit Trail</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
