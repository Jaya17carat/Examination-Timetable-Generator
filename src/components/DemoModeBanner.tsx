/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, ChevronRight, X, Presentation } from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

export const DemoModeBanner: React.FC = () => {
  const { demoModeActive, demoStepIndex, nextDemoStep, prevDemoStep, exitDemoMode, currentRole } = useTimetable();

  if (!demoModeActive) return null;

  const demoStepsDescriptions = [
    '1. Login as Exam Cell Coordinator',
    '2. Open Examination Dashboard',
    '3. Show Course Curriculum Data',
    '4. Show Configured Exam Dates',
    '5. Show Student Enrolments & Cohorts',
    '6. Generate & Inspect Conflict Graph',
    '7. Generate Clash-Free Timetable (Graph Colouring)',
    '8. Show Clash Detection & Safety Audit Report',
    '9. Allocate Examination Halls (Controlled Splitting)',
    '10. Assign Faculty Invigilators',
    '11. Submit Timetable to HOD for Review',
    '12. Login as Head of Department (HOD)',
    '13. Review & Approve Timetable',
    '14. Publish Timetable to University Portal',
    '15. Login as Student (2025DADBT10077)',
    '16. View Personal Schedule & Hall Ticket',
    '17. Download/Print Official Hall Ticket',
  ];

  const currentDesc = demoStepsDescriptions[demoStepIndex] || 'Presentation Step';

  return (
    <div className="bg-zinc-900 text-white px-4 py-2.5 shadow-md border-b border-zinc-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F37021] text-white font-bold text-[10px]">
            <Presentation className="w-3.5 h-3.5" />
            <span>Guided Tour</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#F37021]">
              Step {demoStepIndex + 1}/17:
            </span>
            <span className="font-medium text-white truncate max-w-xs sm:max-w-md">
              {currentDesc}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono text-zinc-400 capitalize">
            Role: {currentRole}
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={prevDemoStep}
              disabled={demoStepIndex === 0}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Previous Step"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={nextDemoStep}
              className="px-3 py-1.5 rounded-lg bg-[#F37021] hover:bg-[#D95B12] text-white font-semibold flex items-center gap-1 transition-colors"
              title="Next Step"
            >
              <span>{demoStepIndex === 16 ? 'Finish' : 'Next Step'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={exitDemoMode}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors ml-1"
              title="Exit Tour"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
