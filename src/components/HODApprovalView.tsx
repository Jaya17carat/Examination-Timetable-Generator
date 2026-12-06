/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileCheck,
  Send,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Award,
  ArrowRight,
  UserCheck,
  Clock,
  Building2,
  AlertOctagon,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useTimetable } from '../context/TimetableContext';
import { ApprovalStatus } from '../types';

export const HODApprovalView: React.FC = () => {
  const {
    approvalStatus,
    approvalHistory,
    approvalDetails,
    rejectionReason,
    approveTimetable,
    rejectTimetable,
    requestChangesTimetable,
    publishTimetable,
    scheduledExams,
    clashes,
    optimizationScore,
    setActiveView,
    getPrePublishValidation,
    officials,
  } = useTimetable();

  const [comments, setComments] = useState('');
  const [selectedRole, setSelectedRole] = useState(
    `${officials.hodName} (${officials.hodDesignation})`
  );
  const [actionDoneMsg, setActionDoneMsg] = useState<string | null>(null);

  // Reject / Request Changes Modal state
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [modalMode, setModalMode] = useState<'reject' | 'changes'>('reject');
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [rejectError, setRejectError] = useState(false);

  const validation = getPrePublishValidation();

  const workflowSteps: ApprovalStatus[] = [
    'Draft',
    'Generated',
    'Ready for Review',
    'HOD Review',
    'Approved',
    'Published',
  ];

  const currentStepIdx = workflowSteps.indexOf(approvalStatus);

  const handleApprove = () => {
    approveTimetable(selectedRole, comments);
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
    });
    setActionDoneMsg('Examination timetable successfully approved with official HOD seal!');
    setComments('');
    setTimeout(() => setActionDoneMsg(null), 4000);
  };

  const handleOpenReject = () => {
    setRejectReasonInput('');
    setRejectError(false);
    setShowRejectModal(true);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReasonInput.trim()) {
      setRejectError(true);
      return;
    }

    rejectTimetable(selectedRole, rejectReasonInput.trim());
    setShowRejectModal(false);
    setActionDoneMsg('Timetable returned to Exam Cell Coordinator for revision with required feedback.');
    setTimeout(() => setActionDoneMsg(null), 4000);
  };

  const handlePublish = () => {
    const success = publishTimetable();
    if (success) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
      setActionDoneMsg('Timetable officially published! Available on Student Portal.');
      setTimeout(() => setActionDoneMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Head of Department (HOD) Approval & Publishing Gate
            </h2>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                approvalStatus === 'Approved' || approvalStatus === 'Published'
                  ? 'bg-emerald-100 text-emerald-800'
                  : approvalStatus === 'Rejected'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-orange-50 text-[#D95B12]'
              }`}
            >
              Current: {approvalStatus}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Official sign-off workflow. HOD reviews graph coloring allocation, clash safety metrics,
            room capacities, and invigilator distribution before publishing to students.
          </p>
        </div>

        {approvalStatus === 'Approved' && (
          <button
            onClick={handlePublish}
            disabled={!validation.canPublish}
            className="py-2.5 px-5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-500/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Publish to Student Portal</span>
          </button>
        )}
      </div>

      {/* Success / Alert Banner */}
      {actionDoneMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionDoneMsg}</span>
        </div>
      )}

      {/* Rejection Alert if Rejected */}
      {approvalStatus === 'Rejected' && rejectionReason && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-red-950 text-xs space-y-1">
          <p className="font-bold flex items-center gap-1.5 text-red-900">
            <AlertOctagon className="w-4 h-4 text-red-600" />
            <span>Revision Required by HOD</span>
          </p>
          <p className="text-red-800 font-medium">{rejectionReason}</p>
        </div>
      )}

      {/* Workflow Stage Progress Bar */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">
          Timetable Approval Life Cycle
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {workflowSteps.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;

            return (
              <div
                key={step}
                className={`p-3 rounded-xl border text-xs transition-all relative ${
                  isCurrent
                    ? 'bg-orange-50 border-orange-200 text-[#D95B12] shadow-xs'
                    : isCompleted
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-400'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className={`w-4 h-4 rounded-full font-bold text-[9px] flex items-center justify-center ${
                      isCompleted ? 'bg-emerald-600 text-white' : 'bg-zinc-300 text-zinc-600'
                    }`}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </span>
                  <span className="font-bold text-xs truncate">{step}</span>
                </div>
                <p className="text-[10px] text-zinc-500 truncate">
                  {idx === 0
                    ? 'Courses mapped'
                    : idx === 1
                    ? 'Slots assigned'
                    : idx === 2
                    ? '0 Clashes verified'
                    : idx === 3
                    ? 'Under HOD review'
                    : idx === 4
                    ? 'Authorized'
                    : 'Live on Portal'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Navigation Audit Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => setActiveView('clash-detection')}
          className="p-3.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-left transition-all shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="font-bold text-xs text-zinc-900">View Clash Report</p>
              <p className="text-[11px] text-zinc-500">0 Hard Clashes Detected</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-zinc-400" />
        </button>

        <button
          onClick={() => setActiveView('hall-allocation')}
          className="p-3.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-left transition-all shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-amber-600" />
            <div>
              <p className="font-bold text-xs text-zinc-900">View Hall Allocation</p>
              <p className="text-[11px] text-zinc-500">Controlled Capacity Splitting</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-zinc-400" />
        </button>

        <button
          onClick={() => setActiveView('invigilation')}
          className="p-3.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-left transition-all shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-[#D95B12]" />
            <div>
              <p className="font-bold text-xs text-zinc-900">View Invigilation</p>
              <p className="text-[11px] text-zinc-500">Balanced Duty Roster</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-zinc-400" />
        </button>
      </div>

      {/* Section 17 Pre-Publishing Validation Checklist */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div>
            <h3 className="text-base font-bold text-zinc-900">Pre-Publishing Verification Checklist</h3>
            <p className="text-xs text-zinc-500">All 7 mandatory statutory requirements must pass before public release</p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              validation.canPublish
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {validation.canPublish ? 'Ready to Publish ✓' : `${validation.failedCount} Action Items Required`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            { label: 'Course mapping complete (9 codes = 9 subjects)', passed: validation.courseMappingComplete },
            { label: 'No student exam session clashes (0 overlaps)', passed: validation.noStudentClashes },
            { label: 'No holiday conflicts (Academic calendar protected)', passed: validation.noHolidayConflicts },
            { label: 'Room capacities valid (No desk overflow)', passed: validation.roomCapacitiesValid },
            { label: 'No faculty double duties in same session', passed: validation.noFacultyDoubleDuties },
            { label: 'All 9 curriculum courses scheduled', passed: validation.allCoursesScheduled },
            { label: 'HOD approval completed with official endorsement', passed: validation.hodApprovalCompleted },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border flex items-center justify-between ${
                item.passed ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950' : 'bg-red-50/60 border-red-200 text-red-950'
              }`}
            >
              <div className="flex items-center gap-2">
                {item.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span className="font-medium">{item.label}</span>
              </div>
              <span className={`text-[10px] font-bold uppercase ${item.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                {item.passed ? 'PASS' : 'FAIL'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Dedicated HOD Approval Card */}
      <div className="bg-white rounded-2xl border-2 border-zinc-200 shadow-md p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-zinc-200 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F37021] text-white flex items-center justify-center font-bold shadow-md shrink-0">
              <UserCheck className="w-6 h-6 text-orange-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-zinc-900 tracking-tight">
                  Head of Department (HOD) Approval Card
                </h3>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-orange-50 text-[#D95B12] border border-orange-200">
                  Statutory Sign-Off
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Official institutional review and endorsement by Department Leadership
              </p>
            </div>
          </div>

          {approvalStatus === 'Approved' && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Approved by T. Sudheer</span>
              <span className="text-[11px] font-mono text-emerald-600">({approvalDetails?.approvedAt || '10:30 AM'})</span>
            </div>
          )}
        </div>

        {/* HOD Authority Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-50/80 p-4 rounded-xl border border-zinc-200 text-xs">
          <div>
            <p className="text-zinc-400 font-bold uppercase text-[10px]">Head of Department</p>
            <p className="font-extrabold text-zinc-900 text-sm mt-0.5">{officials.hodName}</p>
            <p className="text-[11px] text-[#D95B12] font-semibold">{officials.hodDesignation}</p>
          </div>
          <div>
            <p className="text-zinc-400 font-bold uppercase text-[10px]">Department</p>
            <p className="font-extrabold text-zinc-900 text-sm mt-0.5">CAD</p>
            <p className="text-[11px] text-zinc-500">AI & DS / Computing</p>
          </div>
          <div>
            <p className="text-zinc-400 font-bold uppercase text-[10px]">Academic Year</p>
            <p className="font-extrabold text-zinc-900 text-sm mt-0.5">{officials.academicYear}</p>
            <p className="text-[11px] text-zinc-500">{officials.section}</p>
          </div>
          <div>
            <p className="text-zinc-400 font-bold uppercase text-[10px]">Semester</p>
            <p className="font-extrabold text-zinc-900 text-sm mt-0.5">II Year – I Semester</p>
            <p className="text-[11px] text-zinc-500">{officials.block}</p>
          </div>
        </div>

        {/* Review Authority & Remarks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Reviewing Authority Profile</label>
            <input
              type="text"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full text-xs rounded-xl border border-zinc-300 p-2.5 bg-zinc-50 text-zinc-900 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Preset Evaluation Remark</label>
            <select
              onChange={(e) => setComments(e.target.value)}
              className="w-full text-xs rounded-xl border border-zinc-300 p-2.5 bg-white text-zinc-800"
            >
              <option value="">-- Choose Standard Endorsement --</option>
              <option value="All hard constraints satisfied. Timetable verified clash-free and approved for semester examinations.">
                Standard Approval: All constraints verified & approved
              </option>
              <option value="Approved with recommendation to keep extra floating invigilators on standby in University Block.">
                Approved with note: Standby invigilators recommended in University Block
              </option>
              <option value="Request revision: Please provide minimum 2 days gap before Discrete Mathematical Structures.">
                Revision Request: Increase preparation gap before CSEL201
              </option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Official Endorsement Notes / Changes Requested
          </label>
          <textarea
            rows={3}
            placeholder="Type official comments or revision instructions..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="w-full text-xs rounded-xl border border-zinc-300 p-3 focus:outline-none focus:ring-2 focus:ring-[#F37021]"
          />
        </div>

        {/* 3 Explicit Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-200">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Clock className="w-4 h-4 text-zinc-400" />
            <span>Official digital seal will record timestamp and authority endorsement upon approval.</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Reject Button */}
            <button
              onClick={() => {
                setModalMode('reject');
                setRejectReasonInput('');
                setRejectError(false);
                setShowRejectModal(true);
              }}
              className="px-4 py-2.5 text-xs font-extrabold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl border border-red-300 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <XCircle className="w-4 h-4 text-red-600" />
              <span>Reject</span>
            </button>

            {/* Request Changes Button */}
            <button
              onClick={() => {
                setModalMode('changes');
                setRejectReasonInput('');
                setRejectError(false);
                setShowRejectModal(true);
              }}
              className="px-4 py-2.5 text-xs font-extrabold text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-xl border border-amber-300 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Request Changes</span>
            </button>

            {/* Approve Timetable Button */}
            <button
              onClick={handleApprove}
              className="px-5 py-2.5 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>Approve Timetable</span>
            </button>
          </div>
        </div>
      </div>

      {/* Reject / Request Changes Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div>
              <h3 className={`text-base font-bold flex items-center gap-2 ${modalMode === 'reject' ? 'text-red-700' : 'text-amber-800'}`}>
                {modalMode === 'reject' ? (
                  <>
                    <AlertOctagon className="w-5 h-5 text-red-600" />
                    <span>Timetable Rejection Justification</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <span>Request Timetable Changes</span>
                  </>
                )}
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                {modalMode === 'reject'
                  ? 'The statutory regulations require a detailed justification when rejecting the examination schedule.'
                  : 'Specify instructions for the Exam Cell Coordinator to revise slot allocations, hall quotas, or faculty duties.'}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!rejectReasonInput.trim()) {
                  setRejectError(true);
                  return;
                }
                if (modalMode === 'reject') {
                  rejectTimetable(selectedRole, rejectReasonInput.trim());
                  setActionDoneMsg('Timetable returned to Exam Cell Coordinator for revision with required feedback.');
                } else {
                  requestChangesTimetable(rejectReasonInput.trim());
                  setActionDoneMsg('Change request sent to Exam Cell Coordinator with requested revisions.');
                }
                setShowRejectModal(false);
                setTimeout(() => setActionDoneMsg(null), 4000);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  {modalMode === 'reject' ? 'Reason for Rejection' : 'Specific Revision Instructions'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder={
                    modalMode === 'reject'
                      ? 'Specify the critical violation or scheduling conflict...'
                      : 'e.g. Please ensure 2 days gap before CSEL201 Discrete Mathematical Structures and assign extra invigilators to University Block...'
                  }
                  value={rejectReasonInput}
                  onChange={(e) => {
                    setRejectReasonInput(e.target.value);
                    if (e.target.value.trim()) setRejectError(false);
                  }}
                  className={`w-full rounded-xl border p-2.5 focus:outline-none focus:ring-2 ${
                    rejectError ? 'border-red-500 ring-red-200' : 'border-zinc-300 ring-orange-200'
                  }`}
                  required
                />
                {rejectError && (
                  <p className="text-red-600 text-[11px] font-semibold mt-1">
                    Details are required before submitting.
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="px-3.5 py-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-1.5 rounded-lg text-white font-semibold shadow-sm ${
                    modalMode === 'reject' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {modalMode === 'reject' ? 'Confirm Rejection & Notify' : 'Submit Change Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approval Audit Trail History */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <h3 className="text-base font-bold text-zinc-900 mb-3">Sign-off Log & Audit Trail</h3>
        <div className="divide-y divide-zinc-100 text-xs">
          {approvalHistory.map((item, idx) => (
            <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-zinc-900">{item.author}</span>
                  <span className="text-[10px] text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                    {item.role}
                  </span>
                </div>
                <p className="text-zinc-600 mt-1 leading-relaxed">{item.text}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-[10px] text-zinc-400 block">{item.date}</span>
                <span className="text-[11px] font-bold text-emerald-700 mt-0.5 block">{item.action}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
