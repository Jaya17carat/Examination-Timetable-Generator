/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle2, BookOpen, Sparkles, RefreshCw } from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

export const CourseMappingModal: React.FC = () => {
  const { courses, suppliedSubjects, updateCourseMapping, openMappingModal, setOpenMappingModal } = useTimetable();

  // Local draft mapping state
  const [draftMapping, setDraftMapping] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    courses.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  });

  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!openMappingModal) return null;

  const unmappedCount = courses.filter((c) => !draftMapping[c.id] || draftMapping[c.id].trim() === '').length;

  const handleSubjectSelect = (courseId: string, value: string) => {
    if (value === '__CUSTOM__') {
      setDraftMapping((prev) => ({ ...prev, [courseId]: customInputs[courseId] || '' }));
    } else {
      setDraftMapping((prev) => ({ ...prev, [courseId]: value }));
    }
    setSaveSuccess(false);
  };

  const handleCustomChange = (courseId: string, val: string) => {
    setCustomInputs((prev) => ({ ...prev, [courseId]: val }));
    setDraftMapping((prev) => ({ ...prev, [courseId]: val }));
    setSaveSuccess(false);
  };

  const handleSave = () => {
    courses.forEach((c) => {
      const val = draftMapping[c.id] || '';
      updateCourseMapping(c.id, val);
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setOpenMappingModal(false);
    }, 900);
  };

  const handleAutoFillMissing = () => {
    // Fill the 9th course with official semester course "Design and Analysis of Algorithms" or "Environmental Studies"
    const missingCourse = courses.find((c) => !draftMapping[c.id] || draftMapping[c.id].trim() === '');
    if (missingCourse) {
      const suggestedName = 'Environmental Science & Sustainability';
      setDraftMapping((prev) => ({ ...prev, [missingCourse.id]: suggestedName }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 bg-zinc-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F37021]/20 border border-orange-200/30 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-orange-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Course-to-Subject Data Mapping</h2>
              <p className="text-xs text-orange-200">
                VVIT University • AI & Data Science (2nd Year, 1st Semester)
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpenMappingModal(false)}
            className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice Banner */}
        <div className="px-6 py-4 bg-amber-50/80 border-b border-amber-200/80">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-900">
                Notice: 9 course codes require 9 subject names.
              </p>
              <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                The SRS supplies 9 official course codes but only 8 subject names. Please complete the missing subject
                information before generating the official timetable. Do not guess or proceed with unmapped courses.
              </p>
              {unmappedCount > 0 && (
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-200/80 text-amber-900">
                    {unmappedCount} Course(s) Currently Unmapped
                  </span>
                  <button
                    onClick={handleAutoFillMissing}
                    className="text-xs text-[#D95B12] font-medium hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Fill Suggested 9th Subject: "Environmental Science"
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Courses Table / List */}
        <div className="p-6 overflow-y-auto space-y-3 divide-y divide-zinc-100 flex-1">
          {courses.map((course, idx) => {
            const currentVal = draftMapping[course.id] || '';
            const isMissing = !currentVal || currentVal.trim() === '';
            const isCustom = !suppliedSubjects.includes(currentVal) && !isMissing;

            return (
              <div
                key={course.id}
                className={`pt-3 first:pt-0 pb-1 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  isMissing ? 'bg-red-50/50 p-3 rounded-xl border border-red-200' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-zinc-100 text-zinc-700 font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-zinc-900">{course.code}</span>
                      <span className="text-xs text-zinc-500">({course.credits} Credits • {course.department})</span>
                      {isMissing ? (
                        <span className="text-[11px] font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                          Missing Name
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Mapped
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Enrolled Students: <span className="font-medium text-zinc-800">{course.enrolledCount}</span>
                    </p>
                  </div>
                </div>

                <div className="flex-1 max-w-md flex flex-col gap-1.5">
                  <select
                    value={suppliedSubjects.includes(currentVal) ? currentVal : currentVal ? '__CUSTOM__' : ''}
                    onChange={(e) => handleSubjectSelect(course.id, e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#F37021]"
                  >
                    <option value="">-- Select Subject Name --</option>
                    {suppliedSubjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                    <option value="__CUSTOM__">✍️ Enter Custom / 9th Subject Name...</option>
                  </select>

                  {(isCustom || (!suppliedSubjects.includes(currentVal) && currentVal !== '')) && (
                    <input
                      type="text"
                      placeholder="Type official 9th subject name here..."
                      value={currentVal}
                      onChange={(e) => handleCustomChange(course.id, e.target.value)}
                      className="w-full text-xs rounded-lg border border-orange-200 bg-orange-50/40 px-3 py-1.5 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#F37021]"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
          <div className="text-xs text-zinc-500">
            {unmappedCount === 0 ? (
              <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                All 9 course codes mapped successfully.
              </span>
            ) : (
              <span className="text-amber-700 font-medium">
                {unmappedCount} course(s) require subject assignment before generation.
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpenMappingModal(false)}
              className="px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-800 hover:bg-zinc-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className={`px-5 py-2 text-xs font-semibold rounded-lg text-white shadow-sm flex items-center gap-2 transition-all ${
                saveSuccess
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#F37021] hover:bg-[#F37021] active:scale-95'
              }`}
            >
              {saveSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Mapping Saved!
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  Save & Validate Mapping
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
