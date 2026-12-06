/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Printer,
  Download,
  Share2,
  CheckCircle2,
  Hourglass,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

const OFFICIAL_LOGO_URL = '/assets/aistudio/Screenshot_2025-12-14_095321_26e7b1aa.png';

export const StudentPortalView: React.FC = () => {
  const { scheduledExams, currentStudentId, setCurrentStudentId, students, settings, currentRole } = useTimetable();

  const currentStudent = students.find((s) => s.regNumber === currentStudentId) || students[0];

  const targetDate = new Date('2026-12-07T09:30:00').getTime();
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 20,
    hours: 14,
    minutes: 30,
    seconds: 0,
  });

  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const firstExam = scheduledExams[0];

  return (
    <div className="space-y-6">
      {/* Student Admit Card Header */}
      <div className="bg-zinc-900 rounded-2xl text-white p-6 sm:p-7 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shrink-0">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="VVIT University Logo"
                className="h-11 w-auto object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#F37021]">
                Student Examination Portal · Official Admit Card
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {currentStudent.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-300 font-mono">
                <span>Roll: <strong className="text-white">{currentStudent.regNumber}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Room: <strong className="text-white">{currentStudent.roomNumber || 'UHB2-118'}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Class Teacher: <strong className="text-white">{currentStudent.classTeacher || 'K.P. Babu Sir'}</strong></span>
                <span aria-hidden="true">·</span>
                <span>{settings.year} – {settings.semester}</span>
              </div>
            </div>
          </div>

          {currentRole !== 'student' && (
            <div className="bg-zinc-800 p-3 rounded-xl border border-zinc-700 shrink-0 text-xs">
              <label className="block text-[10px] font-semibold text-zinc-400 mb-1">
                Preview Candidate Roll No (10077–10151):
              </label>
              <select
                value={currentStudentId}
                onChange={(e) => setCurrentStudentId(e.target.value)}
                className="bg-zinc-900 text-white rounded-lg px-2.5 py-1.5 font-mono text-xs border border-zinc-700"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.regNumber}>
                    {s.regNumber} — {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Countdown & First Exam Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-2">
              <span className="flex items-center gap-1.5 text-[#D95B12]">
                <Hourglass className="w-4 h-4" />
                Exam Countdown
              </span>
              <span className="font-mono">07 Dec 2026</span>
            </div>
            <p className="text-xs text-zinc-600">Time remaining until End Semester Examinations:</p>

            <div className="grid grid-cols-4 gap-2 my-4 text-center">
              {[
                { val: timeLeft.days, label: 'Days' },
                { val: timeLeft.hours, label: 'Hours' },
                { val: timeLeft.minutes, label: 'Mins' },
                { val: timeLeft.seconds, label: 'Secs' },
              ].map((t) => (
                <div key={t.label} className="bg-zinc-900 text-white p-2.5 rounded-xl">
                  <span className="font-mono font-bold text-xl block tabular-nums">{t.val}</span>
                  <span className="text-[10px] text-zinc-400">{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Admit Card verified for Room {currentStudent.roomNumber}</span>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <span className="text-xs font-semibold text-zinc-500">
                First Scheduled Examination
              </span>
              <span className="text-xs font-mono font-bold text-[#D95B12]">
                {firstExam ? `${firstExam.session} Session` : 'Forenoon (FN)'}
              </span>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-mono font-bold text-[#F37021] text-sm">
                  {firstExam?.courseCode || 'MATL201'}
                </span>
                <h3 className="text-lg font-bold text-zinc-900 mt-0.5">
                  {firstExam?.courseName || 'Complex Variables and Linear Algebra'}
                </h3>
                <p className="text-xs text-zinc-600 mt-1">
                  {firstExam ? `${firstExam.dayName}, ${firstExam.date}` : 'Monday, 07 December 2026'} ·{' '}
                  {firstExam ? `${firstExam.startTime} – ${firstExam.endTime}` : '09:30 AM – 12:30 PM'} · Faculty:{' '}
                  {firstExam?.facultyName || 'Ch. Nagaratnaiah'}
                </p>
              </div>

              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 text-center shrink-0">
                <p className="text-[11px] text-zinc-500 font-semibold">Allotted Classroom</p>
                <p className="text-xl font-bold font-mono text-zinc-900 mt-0.5">
                  {currentStudent.roomNumber || 'UHB2-118'}
                </p>
                <p className="text-[11px] text-zinc-500">DAIBTI Section 02</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-zinc-100 mt-4 no-print">
            <button
              onClick={handlePrint}
              className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#D95B12] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Admit Card</span>
            </button>
            <button
              onClick={handlePrint}
              className="py-2.5 px-3.5 rounded-xl text-xs font-semibold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-zinc-600" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={handleShare}
              className="py-2.5 px-3.5 rounded-xl text-xs font-semibold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-zinc-600" />
              <span>{shareCopied ? 'Link Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Personal Timetable Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden print-full-width">
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-zinc-900">My Examination Timetable</h3>
            <p className="text-xs text-zinc-500">
              Candidate Schedule · {currentStudent.name} ({currentStudent.regNumber})
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-zinc-700">
            {scheduledExams.length || 9} Registered Papers
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Course Code</th>
                <th className="py-3.5 px-4">Session</th>
                <th className="py-3.5 px-4">Time</th>
                <th className="py-3.5 px-4">Hall</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {scheduledExams.length > 0 ? (
                scheduledExams.map((exam, i) => (
                  <tr key={exam.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-zinc-900 whitespace-nowrap">
                      {exam.date} ({exam.dayName})
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-zinc-800">{exam.courseName}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#D95B12]">{exam.courseCode}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                          exam.session === 'FN'
                            ? 'bg-[#FFF4EC] text-[#D95B12]'
                            : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {exam.session}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] whitespace-nowrap text-zinc-700">
                      {exam.startTime} – {exam.endTime}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-zinc-900">
                      {exam.allocatedRooms[i % exam.allocatedRooms.length]?.roomNumber || 'UHB2-118'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-400">
                    Timetable draft is being prepared by the Exam Cell. Scheduled exams will appear here once released.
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
