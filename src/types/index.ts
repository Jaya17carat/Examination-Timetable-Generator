/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SessionType = 'FN' | 'AN'; // Forenoon (10:00 AM - 01:00 PM), Afternoon (02:00 PM - 05:00 PM)

export type UserRole = 'admin' | 'coordinator' | 'hod' | 'faculty' | 'student';

export interface Course {
  id: string;
  code: string;
  name: string; // Subject name
  department: string;
  credits: number;
  year: number;
  semester: number;
  enrolledCount: number;
  isMapped: boolean; // Flag if subject is officially mapped
  facultyName?: string;
  facultyContact?: string;
  examDurationHours?: number;
}

export interface Student {
  id: string;
  regNumber: string; // e.g. 2025DADBT10077
  roll_no?: string;  // unique roll number alias
  name: string;
  roomNumber: string; // UHB2-118
  classTeacher: string; // K.P. Babu Sir
  department: string;
  year: number | string;
  semester: number | string;
  academicYear: string;
  section: string; // DAIBTI Section 02
  email: string;
  status: 'Active' | 'Verified' | 'Pending';
  enrolledCourseCodes: string[];
}

export interface Faculty {
  id: string;
  empId: string;
  name: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  availability: boolean;
  maxDuties: number;
  assignedDuties: number;
}

export interface Room {
  id: string;
  roomNumber: string;
  building: string;
  floor: number;
  capacity: number;
  isAvailable: boolean;
  assignedCourseCode?: string;
  allocatedStudentsCount?: number;
}

export interface ExamSlot {
  id: string;
  date: string; // YYYY-MM-DD
  dayName: string; // Monday, Wednesday, etc.
  session: SessionType;
  startTime: string; // 10:00 AM or 02:00 PM
  endTime: string;   // 01:00 PM or 05:00 PM
}

export interface ScheduledExam {
  id: string;
  courseCode: string;
  courseName: string;
  facultyName?: string;
  facultyContact?: string;
  date: string; // YYYY-MM-DD
  dayName: string;
  session: SessionType;
  startTime: string;
  endTime: string;
  enrolledCount: number;
  allocatedRooms: {
    roomId: string;
    roomNumber: string;
    building: string;
    studentCount: number;
  }[];
  invigilators: {
    facultyId: string;
    facultyName: string;
    roomNumber: string;
  }[];
  slotIndex: number;
  colorHex: string;
  status: 'Scheduled' | 'Verified' | 'Approved';
}

export interface OfficialSignatories {
  timetableInCharge: string;
  hodName: string;
  hodDesignation: string;
  deanAcademics: string;
  registrar: string;
  universityName: string;
  universityFullName: string;
  department: string;
  year: string;
  semester: string;
  academicYear: string;
  section: string;
  block: string;
  professorInCharge: string;
  profInCharge?: string;
  scholar: string;
  effectiveFrom: string;
  semesterYear?: string;
  examPeriod?: string;
  classRoom?: string;
  classTeacher?: string;
  totalStudents?: number;
  rollNumberRange?: string;
}

export interface ConflictEdge {
  sourceCourse: string;
  targetCourse: string;
  sharedStudentCount: number;
  clashType: 'Direct' | 'Capacity' | 'None';
  currentSlotA?: string;
  currentSlotB?: string;
  status: 'CONFLICT' | 'RESOLVED' | 'NO_CLASH';
}

export interface ClashItem {
  id: string;
  type: 'Student' | 'Course' | 'Room' | 'Faculty' | 'Holiday';
  severity: 'Critical' | 'Warning' | 'Info';
  title: string;
  description: string;
  entitiesInvolved: string[];
  resolved: boolean;
  suggestedAction?: string;
  courseA?: string;
  courseB?: string;
  commonStudentCount?: number;
  currentSlot?: string;
}

export interface ExamSettings {
  academicYear: string;
  department: string;
  year: string;
  semester: string;
  startDate: string;
  endDate: string;
  examDates: string[]; // YYYY-MM-DD
  holidays: string[];  // YYYY-MM-DD
  fnStartTime: string;
  fnEndTime: string;
  anStartTime: string;
  anEndTime: string;
  reportingTimeFN: string;
  reportingTimeAN: string;
  examDurationHours: number;
  minGapDays: number;
  maxExamsPerStudentPerDay: number;
  allowConsecutiveDays: boolean;
}

export type ApprovalStatus =
  | 'Draft'
  | 'Generating'
  | 'Generated'
  | 'Conflict Detected'
  | 'Ready for Review'
  | 'HOD Review'
  | 'Approved'
  | 'Rejected'
  | 'Published'
  | 'Archived';

export interface ActivityLog {
  id: string;
  timestamp: string;
  timeString: string;
  type: 'generate' | 'clash' | 'room' | 'faculty' | 'approval' | 'system' | 'edit';
  message: string;
  user: string;
}

export interface Notice {
  id: string;
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  actionLabel?: string;
  actionKey?: string;
  date: string;
}

export interface EnrolmentRecord {
  id: string;
  studentId: string;
  rollNo: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  department: string;
  semester: string;
  enrolmentType: 'Regular' | 'Supplementary';
  status: 'valid' | 'invalid' | 'duplicate' | 'unknown_course' | 'missing_field';
  errorMessage?: string;
}

export interface DutyChangeRequest {
  id: string;
  facultyId: string;
  facultyName: string;
  examId: string;
  courseCode: string;
  date: string;
  session: SessionType;
  roomNumber: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Declined';
  requestedAt: string;
}

export interface GenerationStepState {
  step: number;
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  message?: string;
}
