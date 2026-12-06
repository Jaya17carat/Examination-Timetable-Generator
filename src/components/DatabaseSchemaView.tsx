/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Table, Key, ArrowRight, ShieldCheck, Layers, GitBranch, Info } from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

interface ColumnDef {
  name: string;
  type: string;
  isPk?: boolean;
  isFk?: boolean;
  isUk?: boolean;
}

interface TableDef {
  name: string;
  count: number;
  pk: string;
  description: string;
  highlight?: boolean;
  columns: ColumnDef[];
}

export const DatabaseSchemaView: React.FC = () => {
  const { courses, rooms, faculty, students, scheduledExams, enrolmentRecords } = useTimetable();

  const tables: TableDef[] = [
    {
      name: 'COURSE',
      count: courses.length,
      pk: 'course_id',
      description: 'Academic curriculum courses with credits and exam durations.',
      columns: [
        { name: 'course_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'course_code', type: 'VARCHAR(20)', isUk: true },
        { name: 'subject_name', type: 'VARCHAR(150)' },
        { name: 'dept_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'credits', type: 'INT' },
        { name: 'year', type: 'INT' },
        { name: 'semester', type: 'INT' },
      ],
    },
    {
      name: 'STUDENT',
      count: 75,
      pk: 'student_id',
      description: 'Candidate records with roll numbers (2025DADBT10077 – 2025DADBT10151), Room UHB2-118, and Class Teacher K.P. Babu Sir.',
      columns: [
        { name: 'student_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'roll_number', type: 'VARCHAR(20)', isUk: true },
        { name: 'student_name', type: 'VARCHAR(100)' },
        { name: 'dept_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'year', type: 'INT' },
        { name: 'semester', type: 'INT' },
        { name: 'section', type: 'VARCHAR(20)' },
        { name: 'room_number', type: 'VARCHAR(20)' },
        { name: 'class_teacher', type: 'VARCHAR(50)' },
      ],
    },
    {
      name: 'ENROLMENT',
      count: 75 * 9,
      pk: 'enrolment_id',
      description: 'CORE CONFLICT SOURCE: Maps 75 verified students to 9 curriculum courses.',
      highlight: true,
      columns: [
        { name: 'enrolment_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'student_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'course_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'enrolment_type', type: 'ENUM("Regular", "Supplementary")' },
        { name: 'academic_year', type: 'VARCHAR(20)' },
      ],
    },
    {
      name: 'ROOM',
      count: rooms.length,
      pk: 'room_id',
      description: 'Physical examination halls with seating capacities and block locations.',
      columns: [
        { name: 'room_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'room_number', type: 'VARCHAR(20)', isUk: true },
        { name: 'block', type: 'VARCHAR(50)' },
        { name: 'floor', type: 'INT' },
        { name: 'capacity', type: 'INT' },
        { name: 'is_available', type: 'BOOLEAN' },
      ],
    },
    {
      name: 'FACULTY',
      count: faculty.length,
      pk: 'faculty_id',
      description: 'Academic faculty roster with maximum duty quotas and department assignments.',
      columns: [
        { name: 'faculty_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'emp_id', type: 'VARCHAR(20)', isUk: true },
        { name: 'faculty_name', type: 'VARCHAR(100)' },
        { name: 'dept_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'designation', type: 'VARCHAR(50)' },
        { name: 'max_duties', type: 'INT' },
      ],
    },
    {
      name: 'EXAM_SLOT',
      count: 16,
      pk: 'slot_id',
      description: 'Discrete time windows defined by exam date and session (FN / AN).',
      columns: [
        { name: 'slot_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'exam_date', type: 'DATE' },
        { name: 'session_type', type: 'ENUM("FN", "AN")' },
        { name: 'start_time', type: 'TIME' },
        { name: 'end_time', type: 'TIME' },
      ],
    },
    {
      name: 'EXAM_SCHEDULE',
      count: scheduledExams.length,
      pk: 'schedule_id',
      description: 'Color-assigned course allocations to specific examination slots.',
      columns: [
        { name: 'schedule_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'course_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'slot_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'chromatic_color_index', type: 'INT' },
        { name: 'status', type: 'VARCHAR(20)' },
      ],
    },
    {
      name: 'HALL_ALLOCATION',
      count: scheduledExams.length * 6,
      pk: 'allocation_id',
      description: 'Controlled student cohort partitioning into physical halls without capacity overflow.',
      columns: [
        { name: 'allocation_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'schedule_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'room_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'allocated_student_count', type: 'INT' },
      ],
    },
    {
      name: 'INVIGILATION',
      count: scheduledExams.length * 8,
      pk: 'invigilation_id',
      description: 'Faculty supervisory assignments guaranteeing zero concurrent dual duties.',
      columns: [
        { name: 'invigilation_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'allocation_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'faculty_id', type: 'VARCHAR(36)', isFk: true },
        { name: 'duty_status', type: 'VARCHAR(20)' },
      ],
    },
    {
      name: 'DEPARTMENT',
      count: 3,
      pk: 'dept_id',
      description: 'University academic departments and specializations.',
      columns: [
        { name: 'dept_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'dept_code', type: 'VARCHAR(20)', isUk: true },
        { name: 'dept_name', type: 'VARCHAR(100)' },
        { name: 'hod_name', type: 'VARCHAR(100)' },
      ],
    },
    {
      name: 'USER',
      count: 5,
      pk: 'user_id',
      description: 'System credentials for Administrator, Coordinator, HOD, Faculty, Student.',
      columns: [
        { name: 'user_id', type: 'VARCHAR(36)', isPk: true },
        { name: 'username', type: 'VARCHAR(50)', isUk: true },
        { name: 'role', type: 'ENUM("admin", "coordinator", "hod", "faculty", "student")' },
        { name: 'email', type: 'VARCHAR(100)' },
      ],
    },
  ];

  const [selectedTable, setSelectedTable] = useState(tables[2]); // Default to ENROLMENT

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              Relational Database Schema & SRS Architecture
            </h2>
            <span className="text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
              11 Core Relational Tables
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
            SRS Entity Architecture: User, Department, Course, Student, Enrolment, Room, Faculty, Exam_Slot,
            Exam_Schedule, Hall_Allocation, Invigilation.
          </p>
        </div>
      </div>

      {/* SRS Relationship Core Callout */}
      <div className="p-5 rounded-2xl bg-[#F37021] text-white shadow-md space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-orange-200 uppercase tracking-wider">
          <GitBranch className="w-4 h-4" />
          <span>Core Conflict Determination Relationship (SRS Section 20)</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 py-2 text-sm sm:text-base font-extrabold font-mono">
          <span className="bg-[#F37021]/40 border border-orange-200/50 px-3 py-1 rounded-xl">STUDENT</span>
          <ArrowRight className="w-4 h-4 text-orange-200" />
          <span className="bg-amber-500/40 border border-amber-400/50 px-3 py-1 rounded-xl text-amber-200">
            ENROLMENT (Key Junction)
          </span>
          <ArrowRight className="w-4 h-4 text-orange-200" />
          <span className="bg-[#F37021]/40 border border-orange-200/50 px-3 py-1 rounded-xl">COURSE</span>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed max-w-4xl">
          The <span className="font-bold text-amber-300 font-mono">ENROLMENT</span> entity is the primary data source for clash detection.
          If two courses share at least one student in <span className="font-mono text-amber-300">ENROLMENT</span>, an undirected edge is established in
          the Conflict Graph, making it mathematically impossible for the Graph Colouring scheduler to assign both courses to the same session.
        </p>
      </div>

      {/* Tables Browser */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Table List */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-4 space-y-2">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider px-2 mb-2">
            Database Entities
          </h3>
          <div className="space-y-1">
            {tables.map((tbl) => {
              const isSelected = selectedTable.name === tbl.name;
              return (
                <button
                  key={tbl.name}
                  onClick={() => setSelectedTable(tbl)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#F37021] text-white font-bold shadow-sm'
                      : tbl.highlight
                      ? 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Table className="w-4 h-4 shrink-0" />
                    <span className="font-mono font-bold">{tbl.name}</span>
                  </div>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {tbl.count} rows
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Table Schema Details */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-lg text-zinc-900">{selectedTable.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 font-mono">
                  PK: {selectedTable.pk}
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-1">{selectedTable.description}</p>
            </div>
            <span className="font-mono text-xs font-bold text-[#D95B12] bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200">
              {selectedTable.count.toLocaleString()} Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Column Name</th>
                  <th className="py-2.5 px-3">Data Type</th>
                  <th className="py-2.5 px-3">Key Constraints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-mono">
                {selectedTable.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-zinc-50">
                    <td className="py-2.5 px-3 font-bold text-zinc-900">{col.name}</td>
                    <td className="py-2.5 px-3 text-[#D95B12]">{col.type}</td>
                    <td className="py-2.5 px-3">
                      {col.isPk ? (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded inline-flex items-center gap-1">
                          <Key className="w-3 h-3" /> PRIMARY KEY
                        </span>
                      ) : col.isFk ? (
                        <span className="text-[10px] font-bold text-zinc-800 bg-zinc-100 px-2 py-0.5 rounded">
                          FOREIGN KEY
                        </span>
                      ) : col.isUk ? (
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          UNIQUE
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-400">NULLABLE</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
