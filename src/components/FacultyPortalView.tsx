/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  UserCheck,
  Calendar,
  Building2,
  Clock,
  Send,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

export const FacultyPortalView: React.FC = () => {
  const {
    faculty,
    currentFacultyId,
    setCurrentFacultyId,
    scheduledExams,
    dutyChangeRequests,
    submitDutyChangeRequest,
    setActiveView,
  } = useTimetable();

  const currentFaculty = faculty.find((f) => f.id === currentFacultyId) || faculty[0];

  // Duties assigned to this faculty member
  interface FacultyDuty {
    examId: string;
    courseCode: string;
    courseName: string;
    date: string;
    dayName: string;
    session: 'FN' | 'AN';
    startTime: string;
    endTime: string;
    roomNumber: string;
    building: string;
  }

  const assignedDuties: FacultyDuty[] = [];
  scheduledExams.forEach((exam) => {
    const isAssigned = exam.invigilators.find((inv) => inv.facultyId === currentFaculty.id);
    if (isAssigned) {
      const room = exam.allocatedRooms.find((r) => r.roomNumber === isAssigned.roomNumber);
      assignedDuties.push({
        examId: exam.id,
        courseCode: exam.courseCode,
        courseName: exam.courseName,
        date: exam.date,
        dayName: exam.dayName,
        session: exam.session,
        startTime: exam.startTime,
        endTime: exam.endTime,
        roomNumber: isAssigned.roomNumber,
        building: room?.building || 'University Block',
      });
    }
  });

  // Modal for Request Duty Change
  const [selectedDutyForChange, setSelectedDutyForChange] = useState<FacultyDuty | null>(null);
  const [changeReason, setChangeReason] = useState('');
  const [requestSubmittedMsg, setRequestSubmittedMsg] = useState(false);

  const handleOpenChangeModal = (duty: FacultyDuty) => {
    setSelectedDutyForChange(duty);
    setChangeReason('');
    setRequestSubmittedMsg(false);
  };

  const handleSubmitChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDutyForChange || !changeReason.trim()) return;

    submitDutyChangeRequest(selectedDutyForChange.examId, selectedDutyForChange.roomNumber, changeReason.trim());
    setRequestSubmittedMsg(true);
    setTimeout(() => {
      setSelectedDutyForChange(null);
      setRequestSubmittedMsg(false);
    }, 1200);
  };

  // Filter requests for this faculty member
  const myRequests = dutyChangeRequests.filter((r) => r.facultyId === currentFaculty.id);

  return (
    <div className="space-y-6">
      {/* Header Profile Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-zinc-800 text-white flex items-center justify-center font-bold text-xl shadow-md">
              {currentFaculty.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
                  {currentFaculty.name}
                </h2>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#D95B12] uppercase">
                  Faculty Invigilator
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {currentFaculty.empId} • {currentFaculty.designation} • {currentFaculty.department}
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">{currentFaculty.email} • {currentFaculty.phone}</p>
            </div>
          </div>

          {/* Quick Faculty Switcher for Testing/Demo */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="text-xs text-zinc-500 font-semibold">Switch Faculty:</label>
            <select
              value={currentFacultyId}
              onChange={(e) => setCurrentFacultyId(e.target.value)}
              className="text-xs rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 font-medium"
            >
              {faculty.slice(0, 10).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.department})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-zinc-100 text-xs">
          <div className="bg-zinc-50 p-3 rounded-xl">
            <p className="text-zinc-400 font-semibold text-[10px] uppercase">Assigned Duties</p>
            <p className="font-mono font-bold text-lg text-[#D95B12] mt-0.5">
              {assignedDuties.length} Duties
            </p>
          </div>
          <div className="bg-zinc-50 p-3 rounded-xl">
            <p className="text-zinc-400 font-semibold text-[10px] uppercase">Maximum Quota</p>
            <p className="font-mono font-bold text-lg text-zinc-800 mt-0.5">
              {currentFaculty.maxDuties} Duties
            </p>
          </div>
          <div className="bg-zinc-50 p-3 rounded-xl">
            <p className="text-zinc-400 font-semibold text-[10px] uppercase">Status</p>
            <p className="font-bold text-lg text-emerald-600 mt-0.5">Active Duty</p>
          </div>
          <div className="bg-zinc-50 p-3 rounded-xl">
            <p className="text-zinc-400 font-semibold text-[10px] uppercase">Duty Requests</p>
            <p className="font-mono font-bold text-lg text-amber-600 mt-0.5">
              {myRequests.length} Submitted
            </p>
          </div>
        </div>
      </div>

      {/* Assigned Duties Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-zinc-900">My Examination Supervision Schedule</h3>
            <p className="text-xs text-zinc-500">Official invigilation assignments for Dec 2026 Semester End Exams</p>
          </div>
          <button
            onClick={() => setActiveView('published-timetable')}
            className="text-xs font-semibold text-[#D95B12] hover:underline flex items-center gap-1"
          >
            <span>View Full Examination Schedule</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Exam Date</th>
                <th className="py-3.5 px-4">Session & Timings</th>
                <th className="py-3.5 px-4">Course</th>
                <th className="py-3.5 px-4">Assigned Hall</th>
                <th className="py-3.5 px-4">Building</th>
                <th className="py-3.5 px-4 text-center">Duty Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {assignedDuties.length > 0 ? (
                assignedDuties.map((duty) => (
                  <tr key={`${duty.examId}-${duty.roomNumber}`} className="hover:bg-zinc-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-zinc-900 whitespace-nowrap">
                      {duty.date} ({duty.dayName})
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          duty.session === 'FN' ? 'bg-orange-50 text-[#D95B12]' : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {duty.session} ({duty.startTime} – {duty.endTime})
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[#D95B12] mr-1.5">{duty.courseCode}</span>
                      <span className="text-zinc-600 line-clamp-1">{duty.courseName}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-zinc-800">{duty.roomNumber}</td>
                    <td className="py-3.5 px-4 text-zinc-600">{duty.building}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Confirmed
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenChangeModal(duty)}
                        className="px-3 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
                      >
                        Request Duty Change
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-400 italic">
                    {scheduledExams.length === 0
                      ? 'Timetable not generated yet. Duties will be populated after generation.'
                      : 'No invigilation duties assigned to this faculty member for the current schedule.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Duty Change Requests History */}
      {myRequests.length > 0 && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
          <h3 className="text-base font-bold text-zinc-900 mb-3">Submitted Duty Change Requests</h3>
          <div className="space-y-3">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-zinc-900">Hall {req.roomNumber}</span>
                    <span className="font-mono text-zinc-600">({req.date} • {req.session})</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        req.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'Declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <p className="text-zinc-600 mt-1">Reason: {req.reason}</p>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">{req.requestedAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request Duty Change Modal */}
      {selectedDutyForChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 mb-2">Request Duty Reassignment</h3>
            <p className="text-xs text-zinc-500 mb-4">
              Submit formal justification to the Exam Cell Coordinator for Hall{' '}
              <span className="font-bold text-zinc-800">{selectedDutyForChange.roomNumber}</span> on{' '}
              <span className="font-mono font-bold text-zinc-800">{selectedDutyForChange.date}</span>.
            </p>

            {requestSubmittedMsg ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-900 font-bold text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Duty change request submitted to Exam Cell.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitChange} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Reason for Inability to Invigilate</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Health emergency, academic conference attendance, official university delegation..."
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-[#F37021]"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDutyForChange(null)}
                    className="px-3.5 py-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#F37021] text-white font-semibold hover:bg-[#F37021] shadow-sm"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
