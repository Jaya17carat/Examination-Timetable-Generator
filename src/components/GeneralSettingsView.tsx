/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, ShieldCheck, Database, CheckCircle2, RotateCcw } from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

export const GeneralSettingsView: React.FC = () => {
  const { resetToDefaults } = useTimetable();
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    resetToDefaults();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">System & Engine Settings</h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              VVIT ERP Engine v4.2
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Configure system runtime preferences, database synchronization, and automated conflict detection intervals.
          </p>
        </div>

        {resetDone && (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Database Reset to Initial Defaults</span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-sm text-zinc-900">Database & State Governance</h3>
        <p className="text-xs text-zinc-500">
          All timetable schedules, room allocations, invigilation duties, and mapping modifications are persisted in
          your browser's local storage.
        </p>

        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-zinc-800">Reset to Standard VVIT Initial Data</p>
            <p className="text-[11px] text-zinc-500">
              Restores the 9 course codes, 8 supplied subjects (with HSMN103 unmapped), 24 halls, and 120 faculty members.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-4 py-2 rounded-xl text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Database</span>
          </button>
        </div>
      </div>
    </div>
  );
};
