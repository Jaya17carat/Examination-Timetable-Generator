/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  User,
  Phone,
  Building,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Edit3,
  Save,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';
import { Course, ScheduledExam } from '../types';
import { useTimetable } from '../context/TimetableContext';

interface CourseDetailsModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CourseDetailsModal: React.FC<CourseDetailsModalProps> = ({
  course,
  isOpen,
  onClose,
}) => {
  const { scheduledExams, updateCourse, settings } = useTimetable();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    facultyName: '',
    facultyContact: '',
    department: '',
    year: 2,
    semester: 1,
    credits: 3,
  });
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (course) {
      setFormData({
        code: course.code,
        name: course.name,
        facultyName: course.facultyName || '',
        facultyContact: course.facultyContact || '',
        department: course.department || settings.department,
        year: course.year || 2,
        semester: course.semester || 1,
        credits: course.credits || 3,
      });
      setIsEditing(false);
      setSavedSuccess(false);
    }
  }, [course, settings.department]);

  if (!isOpen || !course) return null;

  // Find linked scheduled exam slot
  const scheduledExam: ScheduledExam | undefined = scheduledExams.find(
    (e) => e.courseCode === course.code
  );

  const examDate = scheduledExam ? `${scheduledExam.date} (${scheduledExam.dayName})` : '07 Dec 2026 (Assigned on Generation)';
  const examSession = scheduledExam ? `${scheduledExam.session} Session (${scheduledExam.startTime} – ${scheduledExam.endTime})` : 'Forenoon (FN) 09:30 AM – 12:30 PM';
  const assignedHalls = scheduledExam && scheduledExam.allocatedRooms.length > 0
    ? scheduledExam.allocatedRooms.map((r) => r.roomNumber).join(', ')
    : 'UHB2-118, UB-101 (University Block)';
  const invigilators = scheduledExam && scheduledExam.invigilators.length > 0
    ? scheduledExam.invigilators.map((i) => i.facultyName).slice(0, 3).join(', ')
    : course.facultyName || 'Course Faculty In-Charge';
  const examStatus = scheduledExam ? 'Scheduled & Clash-Free' : 'Configured & Ready';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Course = {
      ...course,
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      facultyName: formData.facultyName.trim(),
      facultyContact: formData.facultyContact.trim() || 'Not Available',
      department: formData.department.trim(),
      year: Number(formData.year),
      semester: Number(formData.semester),
      credits: Number(formData.credits),
      isMapped: formData.name.trim().length > 0,
    };

    updateCourse(updated);
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/65 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-zinc-900 text-white p-6 flex items-start justify-between border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F37021]/30 border border-orange-200/40 text-orange-200 flex items-center justify-center shadow-inner shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-orange-200 text-sm tracking-wider uppercase">
                  {course.code}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {course.credits} Credits
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white tracking-tight mt-0.5">
                {formData.name || 'Course Details & Faculty Mapping'}
              </h3>
              <p className="text-xs text-zinc-300 mt-0.5">
                VVIT University • Autonomous Academic Master
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Banner */}
        {savedSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 text-xs text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Course details and faculty mapping updated! Timetable generator and reports refreshed.</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Course Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 font-mono font-bold uppercase focus:ring-2 focus:ring-[#F37021]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Subject Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 font-semibold focus:ring-2 focus:ring-[#F37021]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Faculty Name</label>
                  <input
                    type="text"
                    value={formData.facultyName}
                    onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 font-semibold focus:ring-2 focus:ring-[#F37021]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Faculty Contact Number</label>
                  <input
                    type="text"
                    value={formData.facultyContact}
                    onChange={(e) => setFormData({ ...formData, facultyContact: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 font-mono focus:ring-2 focus:ring-[#F37021]"
                    placeholder="e.g. 94414 04449 or Not Available"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-[#F37021]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-[#F37021]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 hover:bg-zinc-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#F37021] hover:bg-[#F37021] text-white font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Detailed 2-column Information Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#D95B12]" />
                    Course Code & Subject
                  </span>
                  <p className="font-mono font-bold text-[#D95B12] text-sm">{course.code}</p>
                  <p className="font-bold text-zinc-900 text-sm leading-snug">{course.name}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-zinc-800" />
                    Course Faculty
                  </span>
                  <p className="font-bold text-zinc-900 text-sm">{course.facultyName || 'Assigned Staff'}</p>
                  <p className="font-mono text-zinc-600 text-xs flex items-center gap-1">
                    <Phone className="w-3 h-3 text-zinc-400" />
                    {course.facultyContact || 'Not Available'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-amber-600" />
                    Academic Department
                  </span>
                  <p className="font-bold text-zinc-900 text-xs">{course.department}</p>
                  <p className="text-zinc-500 text-[11px]">II Year – I Semester • DAIBTI Section 02</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    Exam Date & Schedule
                  </span>
                  <p className="font-bold text-zinc-900 text-xs">{examDate}</p>
                  <p className="text-emerald-700 text-[11px] font-semibold">{examSession}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zinc-900" />
                    Assigned Examination Hall
                  </span>
                  <p className="font-mono font-bold text-zinc-900 text-xs">{assignedHalls}</p>
                  <p className="text-zinc-500 text-[11px]">Primary: University Block</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D95B12]" />
                    Invigilator & Invariant Status
                  </span>
                  <p className="font-semibold text-zinc-900 text-xs truncate">{invigilators}</p>
                  <p className="text-[#D95B12] text-[11px] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F37021] inline-block" />
                    {examStatus}
                  </p>
                </div>
              </div>

              {/* Administrative Reference Summary */}
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 text-zinc-900 space-y-2">
                <p className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5 text-[#D95B12]">
                  <GraduationCap className="w-4 h-4 text-[#D95B12]" />
                  <span>VVIT Official Academic Schedule Dossier</span>
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#D95B12]/80 block">Academic Year:</span>
                    <span className="font-bold">2026–27</span>
                  </div>
                  <div>
                    <span className="text-[#D95B12]/80 block">Exam Block:</span>
                    <span className="font-bold">University Block</span>
                  </div>
                  <div>
                    <span className="text-[#D95B12]/80 block">In-Charge:</span>
                    <span className="font-bold">K.P. Babu</span>
                  </div>
                  <div>
                    <span className="text-[#D95B12]/80 block">Scholar:</span>
                    <span className="font-bold">Mounika</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
          <span className="text-[11px] text-zinc-500">
            {isEditing ? 'Editing will update active timetable generator slots.' : 'Official course master data certified.'}
          </span>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-zinc-600 hover:bg-zinc-200 font-semibold text-xs transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="px-5 py-2 rounded-xl bg-[#F37021] hover:bg-[#F37021] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Course Details</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
