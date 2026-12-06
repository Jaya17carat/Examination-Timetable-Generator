/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Database,
  BookOpen,
  Users,
  UserCheck,
  Building2,
  Layers,
  Plus,
  Trash2,
  Edit2,
  Search,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { Course, Room, Faculty } from '../types';
import { StudentMasterView } from './StudentMasterView';

interface MasterDataViewProps {
  initialTab?: string;
}

export const MasterDataView: React.FC<MasterDataViewProps> = ({ initialTab = 'courses' }) => {
  const {
    courses,
    rooms,
    faculty,
    totalStudents,
    addCourse,
    updateCourse,
    deleteCourse,
    addRoom,
    updateRoom,
    addFaculty,
    updateFaculty,
    setOpenMappingModal,
  } = useTimetable();

  const resolveTab = (tab: string): 'departments' | 'courses' | 'students' | 'faculty' | 'rooms' => {
    const cleaned = tab.replace('master-', '');
    if (cleaned === 'departments' || cleaned === 'courses' || cleaned === 'students' || cleaned === 'faculty' || cleaned === 'rooms') {
      return cleaned;
    }
    return 'courses';
  };

  const [activeTab, setActiveTab] = useState<'departments' | 'courses' | 'students' | 'faculty' | 'rooms'>(
    resolveTab(initialTab)
  );

  useEffect(() => {
    setActiveTab(resolveTab(initialTab));
  }, [initialTab]);

  const [searchQuery, setSearchQuery] = useState('');

  // Course Add/Edit Modal
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({ code: '', name: '', credits: 3, enrolledCount: 620 });

  const handleOpenAddCourse = () => {
    setEditingCourse(null);
    setCourseForm({ code: '', name: '', credits: 3, enrolledCount: 620 });
    setShowCourseModal(true);
  };

  const handleOpenEditCourse = (c: Course) => {
    setEditingCourse(c);
    setCourseForm({ code: c.code, name: c.name, credits: c.credits, enrolledCount: c.enrolledCount });
    setShowCourseModal(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.code.trim()) return;

    if (editingCourse) {
      updateCourse({
        ...editingCourse,
        code: courseForm.code.trim().toUpperCase(),
        name: courseForm.name.trim(),
        credits: courseForm.credits,
        enrolledCount: courseForm.enrolledCount,
        isMapped: courseForm.name.trim().length > 0,
      });
    } else {
      addCourse({
        code: courseForm.code.trim().toUpperCase(),
        name: courseForm.name.trim(),
        credits: courseForm.credits,
        enrolledCount: courseForm.enrolledCount,
      });
    }
    setShowCourseModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">Master Data Management</h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              SRS Core Tables
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            Maintain curriculum courses, candidate registries, faculty invigilator quotas, and campus examination halls.
          </p>
        </div>

        {activeTab === 'courses' && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setOpenMappingModal(true)}
              className="py-2.5 px-4 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 flex items-center gap-1.5 transition-colors"
            >
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              <span>Edit Subject Mapping</span>
            </button>
            <button
              onClick={handleOpenAddCourse}
              className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#F37021] hover:bg-[#F37021] shadow-sm flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course</span>
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 pb-2 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'departments', label: 'Departments', icon: Layers, count: 3 },
          { id: 'courses', label: 'Courses (Curriculum)', icon: BookOpen, count: courses.length },
          { id: 'students', label: 'Students (Cohorts)', icon: Users, count: totalStudents },
          { id: 'faculty', label: 'Faculty (Invigilators)', icon: UserCheck, count: faculty.length },
          { id: 'rooms', label: 'Rooms (Halls)', icon: Building2, count: rooms.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#F37021] text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-zinc-200 text-zinc-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">Course Code</th>
                  <th className="py-3.5 px-4">Subject Name</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4 text-center">Credits</th>
                  <th className="py-3.5 px-4 text-center">Enrolled Candidates</th>
                  <th className="py-3.5 px-4 text-center">Mapping Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {courses.map((course, idx) => {
                  const isMissing = !course.name || course.name.trim() === '';
                  return (
                    <tr key={course.id} className="hover:bg-zinc-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-zinc-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#D95B12]">{course.code}</td>
                      <td className="py-3.5 px-4 font-semibold text-zinc-900">
                        {isMissing ? (
                          <span className="text-red-600 italic font-normal bg-red-50 px-2 py-0.5 rounded">
                            Unmapped Subject Name
                          </span>
                        ) : (
                          course.name
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-600">{course.department}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-zinc-800">{course.credits}</td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-[#D95B12]">
                        {course.enrolledCount}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {isMissing ? (
                          <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                            Incomplete
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Mapped
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditCourse(course)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-[#D95B12] hover:bg-zinc-100"
                            title="Edit course"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteCourse(course.id)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-zinc-100"
                            title="Delete course"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Departments Tab */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              code: 'AI&DS',
              name: 'Artificial Intelligence and Data Science',
              hod: 'Dr. K. Srinivas Rao',
              students: 75,
              courses: 9,
            },
            {
              code: 'CSE',
              name: 'Computer Science and Engineering',
              hod: 'Dr. P. Venkateswara Rao',
              students: 1240,
              courses: 8,
            },
            {
              code: 'BS&H',
              name: 'Basic Sciences and Humanities',
              hod: 'Dr. T. Venkata Ramana',
              students: 75,
              courses: 2,
            },
          ].map((dept) => (
            <div key={dept.code} className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono font-extrabold text-[#D95B12] text-sm">{dept.code}</span>
                <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">
                  Autonomous
                </span>
              </div>
              <h4 className="font-bold text-zinc-900 text-sm">{dept.name}</h4>
              <div className="pt-2 border-t border-zinc-100 text-xs text-zinc-600 space-y-1">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Head of Dept:</span>
                  <span className="font-medium text-zinc-800">{dept.hod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Students:</span>
                  <span className="font-mono font-bold text-zinc-800">{dept.students}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <StudentMasterView />
      )}

      {/* Faculty Tab */}
      {activeTab === 'faculty' && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-zinc-900">Empanelled Faculty Invigilators (120)</h3>
            <span className="text-xs text-zinc-500">Max Duty Quota: 6 Duties / Session</span>
          </div>
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 uppercase sticky top-0">
                <tr>
                  <th className="py-2.5 px-4">Emp ID</th>
                  <th className="py-2.5 px-4">Faculty Name</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Designation</th>
                  <th className="py-2.5 px-4 text-center">Assigned Duties</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {faculty.slice(0, 15).map((f) => (
                  <tr key={f.id} className="hover:bg-zinc-50">
                    <td className="py-2.5 px-4 font-mono text-zinc-500">{f.empId}</td>
                    <td className="py-2.5 px-4 font-bold text-zinc-900">{f.name}</td>
                    <td className="py-2.5 px-4 text-zinc-600">{f.department}</td>
                    <td className="py-2.5 px-4 text-zinc-600">{f.designation}</td>
                    <td className="py-2.5 px-4 text-center font-mono font-bold text-[#D95B12]">
                      {f.assignedDuties} / {f.maxDuties}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rooms Tab */}
      {activeTab === 'rooms' && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
            <div>
              <h3 className="font-bold text-sm text-zinc-900">Campus Blocks & Examination Halls</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                University Block (5 floors) · Central Block (4 floors) · Siemens Block (3 floors) · A, B, C, D Blocks (4 floors each)
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-zinc-700">{rooms.length} Total Halls</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {rooms.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono font-bold text-zinc-900">{r.roomNumber}</span>
                  <span className="text-[11px] font-mono text-zinc-500">Floor {r.floor}</span>
                </div>
                <p className="text-zinc-600 text-[11px] font-medium">{r.building}</p>
                <div className="mt-2 pt-2 border-t border-zinc-200 flex justify-between font-mono">
                  <span className="text-zinc-400">Capacity:</span>
                  <span className="font-bold text-zinc-800">{r.capacity} seats</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Modal */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-zinc-900 mb-3">
              {editingCourse ? 'Edit Course' : 'Add New Course'}
            </h3>
            <form onSubmit={handleSaveCourse} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-zinc-700 block mb-1">Course Code</label>
                <input
                  type="text"
                  placeholder="e.g. CSEL208"
                  value={courseForm.code}
                  onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 p-2.5 font-mono"
                  required
                />
              </div>
              <div>
                <label className="font-semibold text-zinc-700 block mb-1">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Design & Analysis of Algorithms"
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 p-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Credits</label>
                  <input
                    type="number"
                    value={courseForm.credits}
                    onChange={(e) => setCourseForm({ ...courseForm, credits: parseInt(e.target.value, 10) || 3 })}
                    className="w-full rounded-lg border border-zinc-300 p-2.5"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">Enrolled Count</label>
                  <input
                    type="number"
                    value={courseForm.enrolledCount}
                    onChange={(e) => setCourseForm({ ...courseForm, enrolledCount: parseInt(e.target.value, 10) || 620 })}
                    className="w-full rounded-lg border border-zinc-300 p-2.5"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-3 py-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#F37021] text-white font-semibold hover:bg-[#F37021]"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
