/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Settings2,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Save,
  Plus,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { ExamSettings } from '../types';

export const ExamSettingsView: React.FC = () => {
  const { settings, updateSettings } = useTimetable();

  const [form, setForm] = useState<ExamSettings>({ ...settings });
  const [newHoliday, setNewHoliday] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddHoliday = () => {
    if (!newHoliday || form.holidays.includes(newHoliday)) return;
    setForm((prev) => ({
      ...prev,
      holidays: [...prev.holidays, newHoliday].sort(),
    }));
    setNewHoliday('');
  };

  const handleRemoveHoliday = (h: string) => {
    setForm((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((x) => x !== h),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Examination Configuration & Slot Rules
            </h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              Session 2026–2027
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Configure examination periods, Forenoon (FN) and Afternoon (AN) session timing bands,
            reporting windows, academic holidays, and preparation gap parameters.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Settings Saved Successfully</span>
          </div>
        )}
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Academic & Session Parameters */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
              <Calendar className="w-4 h-4 text-[#D95B12]" />
              <h3 className="font-bold text-sm text-zinc-900">Academic Hierarchy</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Academic Year</label>
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Department</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Target Year</label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Target Semester</label>
                <input
                  type="text"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Exam Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Exam End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Timing Bands & Reporting Windows */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
              <Clock className="w-4 h-4 text-zinc-800" />
              <h3 className="font-bold text-sm text-zinc-900">Session Windows & Durations</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Forenoon (FN) Start Time</label>
                <input
                  type="text"
                  value={form.fnStartTime}
                  onChange={(e) => setForm({ ...form, fnStartTime: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Forenoon (FN) End Time</label>
                <input
                  type="text"
                  value={form.fnEndTime}
                  onChange={(e) => setForm({ ...form, fnEndTime: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Afternoon (AN) Start Time</label>
                <input
                  type="text"
                  value={form.anStartTime}
                  onChange={(e) => setForm({ ...form, anStartTime: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Afternoon (AN) End Time</label>
                <input
                  type="text"
                  value={form.anEndTime}
                  onChange={(e) => setForm({ ...form, anEndTime: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Reporting Window (FN)</label>
                <input
                  type="text"
                  value={form.reportingTimeFN}
                  onChange={(e) => setForm({ ...form, reportingTimeFN: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Exam Duration (Hours)</label>
                <input
                  type="number"
                  value={form.examDurationHours}
                  onChange={(e) => setForm({ ...form, examDurationHours: parseInt(e.target.value, 10) || 3 })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Holidays & Spacing Constraints */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-sm text-zinc-900">Protected Holidays & Constraint Rules</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div>
              <label className="block font-semibold text-zinc-700 mb-1.5">Designated Holidays</label>
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="date"
                  value={newHoliday}
                  onChange={(e) => setNewHoliday(e.target.value)}
                  className="rounded-xl border border-zinc-300 p-2 font-mono flex-1 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddHoliday}
                  className="py-2 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold"
                >
                  Add Holiday
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {form.holidays.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 font-mono text-[11px]"
                  >
                    <span>{h}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHoliday(h)}
                      className="hover:text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Preparation Gap Between Examinations
                </label>
                <select
                  value={form.minGapDays}
                  onChange={(e) => setForm({ ...form, minGapDays: parseInt(e.target.value, 10) })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 bg-white text-xs"
                >
                  <option value={1}>1 Day Gap Minimum (Recommended)</option>
                  <option value={2}>2 Days Gap</option>
                  <option value={0}>0 Days (Consecutive days permitted)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Maximum Examinations per Candidate per Day
                </label>
                <select
                  value={form.maxExamsPerStudentPerDay}
                  onChange={(e) => setForm({ ...form, maxExamsPerStudentPerDay: parseInt(e.target.value, 10) })}
                  className="w-full rounded-xl border border-zinc-300 p-2.5 bg-white text-xs"
                >
                  <option value={1}>1 Exam / Day (Strict Hard Invariant)</option>
                  <option value={2}>2 Exams / Day (Only with Special Clearance)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="py-3 px-6 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#F37021] hover:bg-[#F37021] shadow-md shadow-orange-500/15 flex items-center gap-2 transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save Examination Parameters</span>
          </button>
        </div>
      </form>
    </div>
  );
};
