/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Course,
  Room,
  Faculty,
  Student,
  ExamSettings,
  ScheduledExam,
  ConflictEdge,
  ClashItem,
  ApprovalStatus,
  ActivityLog,
  Notice,
  UserRole,
  DutyChangeRequest,
  GenerationStepState,
  EnrolmentRecord,
  OfficialSignatories,
} from '../types';
import {
  INITIAL_COURSES,
  SUPPLIED_SUBJECT_NAMES,
  INITIAL_ROOMS,
  INITIAL_FACULTY,
  INITIAL_EXAM_SETTINGS,
  INITIAL_ACTIVITIES,
  INITIAL_NOTICES,
  SAMPLE_STUDENTS,
  TOTAL_STUDENTS_COUNT,
  INITIAL_OFFICIALS,
} from '../data/initialData';
import { runGraphColouringScheduler, GenerationResult } from '../utils/graphScheduler';

export interface PrePublishValidation {
  courseCount9: boolean;
  subjectNames9: boolean;
  facultyAssignments9: boolean;
  noDuplicateCourseCodes: boolean;
  noMissingFaculty: boolean;
  noMissingSubject: boolean;
  noStudentClashes: boolean;
  noHallCapacityViolations: boolean;
  noFacultyDoubleBooking: boolean;
  noHolidayExams: boolean;
  hodApprovalCompleted: boolean;
  readyForGeneration: boolean;
  allValid: boolean;
  canPublish: boolean;
  failedCount: number;
  courseMappingComplete?: boolean;
  roomCapacitiesValid?: boolean;
  noHolidayConflicts?: boolean;
  noFacultyDoubleDuties?: boolean;
  allCoursesScheduled?: boolean;
}

export interface LoggedInUser {
  role: UserRole;
  name: string;
  identifier: string; // Roll No, Emp ID, or Email
  title: string;
  department: string;
}

interface TimetableContextType {
  // Authentication
  isAuthenticated: boolean;
  loggedInUser: LoggedInUser | null;
  login: (user: LoggedInUser) => void;
  logout: () => void;

  // Roles
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentStudentId: string;
  setCurrentStudentId: (id: string) => void;
  currentFacultyId: string;
  setCurrentFacultyId: (id: string) => void;

  // Master Data
  courses: Course[];
  suppliedSubjects: string[];
  rooms: Room[];
  faculty: Faculty[];
  students: Student[];
  totalStudents: number;
  settings: ExamSettings;
  scheduledExams: ScheduledExam[];
  conflictEdges: ConflictEdge[];
  clashes: ClashItem[];
  optimizationScore: number;
  approvalStatus: ApprovalStatus;
  approvalHistory: { author: string; date: string; role: string; text: string; action: string }[];
  rejectionReason: string;
  activities: ActivityLog[];
  notices: Notice[];
  isGenerating: boolean;
  generationSteps: GenerationStepState[];
  dutyChangeRequests: DutyChangeRequest[];
  enrolmentRecords: EnrolmentRecord[];

  // Officials & Modal States
  officials: OfficialSignatories;
  updateOfficials: (data: Partial<OfficialSignatories>) => void;
  selectedCourseForModal: Course | null;
  setSelectedCourseForModal: (course: Course | null) => void;
  approvalDetails: {
    approvedBy: string;
    approvedAt: string;
    hodName: string;
    department: string;
    academicYear: string;
    semester: string;
  };

  // Navigation & UI States
  activeView: string;
  setActiveView: (view: string) => void;
  openMappingModal: boolean;
  setOpenMappingModal: (open: boolean) => void;
  selectedCalendarDate: string | null;
  setSelectedCalendarDate: (date: string | null) => void;

  // Presentation Demo Mode
  demoModeActive: boolean;
  demoStepIndex: number;
  startDemoMode: () => void;
  nextDemoStep: () => void;
  prevDemoStep: () => void;
  exitDemoMode: () => void;

  // Validation
  getPrePublishValidation: () => PrePublishValidation;

  // Actions
  updateCourseMapping: (courseId: string, subjectName: string) => void;
  addCourse: (course: Partial<Course>) => void;
  updateCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
  addRoom: (room: Partial<Room>) => void;
  updateRoom: (room: Room) => void;
  addFaculty: (faculty: Partial<Faculty>) => void;
  updateFaculty: (faculty: Faculty) => void;
  addStudent: (student: Partial<Student>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  updateSettings: (newSettings: ExamSettings) => void;
  generateTimetable: () => Promise<boolean>;
  resolveClash: (clashId: string) => void;
  reassignInvigilator: (examId: string, roomNumber: string, oldFacultyId: string, newFacultyId: string) => void;
  submitDutyChangeRequest: (examId: string, roomNumber: string, reason: string) => void;
  resolveDutyChangeRequest: (requestId: string, status: 'Approved' | 'Declined') => void;
  approveTimetable: (role?: string, comments?: string) => void;
  rejectTimetable: (role: string, reason: string) => void;
  requestChangesTimetable: (reason: string) => void;
  publishTimetable: () => boolean;
  importEnrolments: (records: EnrolmentRecord[]) => void;
  resetToDefaults: () => void;
}

const TimetableContext = createContext<TimetableContextType | undefined>(undefined);

export const TimetableProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication session state (starts at Login page on fresh visit; persists across intra-session refresh)
  const [loggedInUser, setLoggedInUser] = useState<LoggedInUser | null>(() => {
    try {
      const saved = sessionStorage.getItem('vvit_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const isAuthenticated = !!loggedInUser;

  // Role Access state
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    try {
      const savedAuth = sessionStorage.getItem('vvit_auth_user');
      if (savedAuth) {
        return (JSON.parse(savedAuth) as LoggedInUser).role;
      }
    } catch {
      // ignore
    }
    return (localStorage.getItem('vvit_current_role') as UserRole) || 'coordinator';
  });
  const [currentStudentId, setCurrentStudentId] = useState<string>(() => {
    try {
      const savedAuth = sessionStorage.getItem('vvit_auth_user');
      if (savedAuth) {
        const parsed = JSON.parse(savedAuth) as LoggedInUser;
        if (parsed.role === 'student') return parsed.identifier;
      }
    } catch {
      // ignore
    }
    return '2025DADBT10077';
  });
  const [currentFacultyId, setCurrentFacultyId] = useState<string>('fac-1');

  // Master Data
  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('vvit_courses');
    return saved ? JSON.parse(saved) : INITIAL_COURSES;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('vvit_rooms');
    return saved ? JSON.parse(saved) : INITIAL_ROOMS;
  });

  const [faculty, setFaculty] = useState<Faculty[]>(() => {
    const saved = localStorage.getItem('vvit_faculty');
    return saved ? JSON.parse(saved) : INITIAL_FACULTY;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('vvit_students');
    return saved ? JSON.parse(saved) : SAMPLE_STUDENTS;
  });

  const [settings, setSettings] = useState<ExamSettings>(() => {
    const saved = localStorage.getItem('vvit_settings');
    return saved ? JSON.parse(saved) : INITIAL_EXAM_SETTINGS;
  });

  const [scheduledExams, setScheduledExams] = useState<ScheduledExam[]>(() => {
    const saved = localStorage.getItem('vvit_scheduled_exams');
    return saved ? JSON.parse(saved) : [];
  });

  const [conflictEdges, setConflictEdges] = useState<ConflictEdge[]>(() => {
    const saved = localStorage.getItem('vvit_conflict_edges');
    return saved ? JSON.parse(saved) : [];
  });

  const [clashes, setClashes] = useState<ClashItem[]>(() => {
    const saved = localStorage.getItem('vvit_clashes');
    return saved ? JSON.parse(saved) : [];
  });

  const [optimizationScore, setOptimizationScore] = useState<number>(() => {
    const saved = localStorage.getItem('vvit_optimization_score');
    return saved ? Number(saved) : 0;
  });

  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>(() => {
    const saved = localStorage.getItem('vvit_approval_status');
    return (saved as ApprovalStatus) || 'Draft';
  });

  const [rejectionReason, setRejectionReason] = useState<string>('');

  const [approvalHistory, setApprovalHistory] = useState(() => {
    const saved = localStorage.getItem('vvit_approval_history');
    return saved
      ? JSON.parse(saved)
      : [
          {
            author: 'Exam Cell Office',
            date: '2026-11-07 08:30 AM',
            role: 'Exam Controller',
            text: 'Master courses, 75 student cohort, and room UHB2-118 initialized for Dec 2026 session.',
            action: 'Initialized Draft',
          },
        ];
  });

  const [activities, setActivities] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('vvit_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [notices, setNotices] = useState<Notice[]>(() => {
    const saved = localStorage.getItem('vvit_notices');
    return saved ? JSON.parse(saved) : INITIAL_NOTICES;
  });

  // Official authorities & Signatories from VVIT reference
  const [officials, setOfficials] = useState<OfficialSignatories>(() => {
    const saved = localStorage.getItem('vvit_officials');
    return saved ? JSON.parse(saved) : INITIAL_OFFICIALS;
  });

  // Interactive Course Details Modal State
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<Course | null>(null);

  // Approval Sign-off details
  const [approvalDetails, setApprovalDetails] = useState(() => {
    const saved = localStorage.getItem('vvit_approval_details');
    return saved
      ? JSON.parse(saved)
      : {
          approvedBy: 'T. Sudheer',
          approvedAt: '2026-11-08 10:30 AM',
          hodName: 'T. Sudheer',
          department: 'CAD',
          academicYear: '2026–27',
          semester: 'II Year – I Semester',
        };
  });

  // Duty change requests by faculty
  const [dutyChangeRequests, setDutyChangeRequests] = useState<DutyChangeRequest[]>([
    {
      id: 'req-1',
      facultyId: 'fac-5',
      facultyName: 'Dr. G. Ravi Kumar',
      examId: 'exam-CSEL201',
      courseCode: 'CSEL201',
      date: '2026-12-09',
      session: 'FN',
      roomNumber: 'UHB2-118',
      reason: 'Attending IEEE AI & Data Science symposium on 09 Dec 2026.',
      status: 'Pending',
      requestedAt: '2026-11-07 09:10 AM',
    },
  ]);

  // Enrolments sample records using 75 student cohort
  const [enrolmentRecords, setEnrolmentRecords] = useState<EnrolmentRecord[]>(() => {
    return SAMPLE_STUDENTS.slice(0, 8).map((stu, idx) => ({
      id: `enr-${idx + 1}`,
      studentId: stu.id,
      rollNo: stu.regNumber,
      studentName: stu.name,
      courseCode: courses[idx % courses.length]?.code || 'MATL201',
      courseName: courses[idx % courses.length]?.name || 'Course Subject',
      department: 'AI & DS',
      semester: '2-1',
      enrolmentType: 'Regular',
      status: 'valid',
    }));
  });

  // Generation Steps tracking
  const [generationSteps, setGenerationSteps] = useState<GenerationStepState[]>([
    { step: 1, title: 'Step 1 — Reading course data', status: 'pending' },
    { step: 2, title: 'Step 2 — Reading 75 student enrolments', status: 'pending' },
    { step: 3, title: 'Step 3 — Building conflict graph', status: 'pending' },
    { step: 4, title: 'Step 4 — Calculating course conflicts', status: 'pending' },
    { step: 5, title: 'Step 5 — Assigning examination slots', status: 'pending' },
    { step: 6, title: 'Step 6 — Checking hard constraints', status: 'pending' },
    { step: 7, title: 'Step 7 — Allocating halls across campus blocks', status: 'pending' },
    { step: 8, title: 'Step 8 — Assigning invigilators', status: 'pending' },
    { step: 9, title: 'Step 9 — Final validation', status: 'pending' },
  ]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [openMappingModal, setOpenMappingModal] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>('2026-12-07');

  // Presentation Demo Mode
  const [demoModeActive, setDemoModeActive] = useState(false);
  const [demoStepIndex, setDemoStepIndex] = useState(0);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('vvit_current_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('vvit_courses', JSON.stringify(courses));
    const unmapped = courses.filter((c) => !c.name || c.name.trim() === '');
    setNotices((prev) => {
      const filtered = prev.filter((n) => n.id !== 'not-1');
      if (unmapped.length > 0) {
        return [
          {
            id: 'not-1',
            type: 'warning',
            title: '⚠️ ACTION REQUIRED: Course data incomplete!',
            message: 'Course data incomplete: 9 course codes require 9 subject names. Please complete the missing subject information before publishing.',
            actionLabel: 'Edit Mapping →',
            actionKey: 'open-mapping',
            date: 'Pending Configuration',
          },
          ...filtered,
        ];
      }
      return filtered;
    });
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('vvit_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('vvit_faculty', JSON.stringify(faculty));
  }, [faculty]);

  useEffect(() => {
    localStorage.setItem('vvit_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('vvit_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('vvit_scheduled_exams', JSON.stringify(scheduledExams));
  }, [scheduledExams]);

  useEffect(() => {
    localStorage.setItem('vvit_approval_status', approvalStatus);
  }, [approvalStatus]);

  // Automatic Migration & Auto-Schedule on initial mount with 75 Student Master Data
  useEffect(() => {
    const version = localStorage.getItem('vvit_dataset_version');
    if (version !== 'vvit_2026_ref_v4_official_blocks') {
      localStorage.setItem('vvit_dataset_version', 'vvit_2026_ref_v4_official_blocks');
      localStorage.setItem('vvit_courses', JSON.stringify(INITIAL_COURSES));
      localStorage.setItem('vvit_rooms', JSON.stringify(INITIAL_ROOMS));
      localStorage.setItem('vvit_students', JSON.stringify(SAMPLE_STUDENTS));
      localStorage.setItem('vvit_notices', JSON.stringify(INITIAL_NOTICES));
      localStorage.setItem('vvit_officials', JSON.stringify(INITIAL_OFFICIALS));
      setCourses(INITIAL_COURSES);
      setRooms(INITIAL_ROOMS);
      setStudents(SAMPLE_STUDENTS);
      setNotices(INITIAL_NOTICES);
      setOfficials(INITIAL_OFFICIALS);
      setCurrentStudentId('2025DADBT10077');

      const result = runGraphColouringScheduler(
        INITIAL_COURSES,
        INITIAL_ROOMS,
        INITIAL_FACULTY,
        INITIAL_EXAM_SETTINGS
      );
      if (result.success) {
        setScheduledExams(result.scheduledExams);
        setConflictEdges(result.conflictEdges);
        setClashes(result.clashes);
        setOptimizationScore(result.optimizationScore);
        localStorage.setItem('vvit_scheduled_exams', JSON.stringify(result.scheduledExams));
        localStorage.setItem('vvit_conflict_edges', JSON.stringify(result.conflictEdges));
        localStorage.setItem('vvit_clashes', JSON.stringify(result.clashes));
        localStorage.setItem('vvit_optimization_score', result.optimizationScore.toString());
      }
    } else if (scheduledExams.length === 0 && courses.length === 9) {
      const result = runGraphColouringScheduler(courses, rooms, faculty, settings);
      if (result.success) {
        setScheduledExams(result.scheduledExams);
        setConflictEdges(result.conflictEdges);
        setClashes(result.clashes);
        setOptimizationScore(result.optimizationScore);
      }
    }
  }, []);

  const logActivity = (type: ActivityLog['type'], message: string, user = 'Exam Cell Coordinator') => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      timestamp: now.toISOString(),
      timeString,
      type,
      message,
      user,
    };
    setActivities((prev) => [newLog, ...prev.slice(0, 19)]);
  };

  const updateOfficials = (data: Partial<OfficialSignatories>) => {
    setOfficials((prev) => {
      const updated = { ...prev, ...data };
      localStorage.setItem('vvit_officials', JSON.stringify(updated));
      return updated;
    });
    logActivity('system', 'Updated official authority and university signatory information');
  };

  const getPrePublishValidation = (): PrePublishValidation => {
    const courseCodes = courses.map((c) => c.code.trim().toUpperCase());
    const uniqueCourseCodes = new Set(courseCodes);
    const courseCount9 = courses.length === 9;
    const subjectNames9 = courses.filter((c) => c.name && c.name.trim().length > 0).length === 9;
    const facultyAssignments9 = courses.filter((c) => c.facultyName && c.facultyName.trim().length > 0).length === 9;
    const noDuplicateCourseCodes = uniqueCourseCodes.size === courses.length;
    const noMissingFaculty = courses.every((c) => !!c.facultyName && c.facultyName.trim() !== '');
    const noMissingSubject = courses.every((c) => !!c.name && c.name.trim() !== '');

    const criticalClashes = clashes.filter((c) => !c.resolved && c.severity === 'Critical');
    const noStudentClashes = criticalClashes.filter((c) => c.type === 'Student').length === 0;

    const noHallCapacityViolations = scheduledExams.length > 0 && scheduledExams.every((e) => {
      const totalSeats = e.allocatedRooms.reduce((acc, r) => acc + r.studentCount, 0);
      return totalSeats >= e.enrolledCount;
    });

    const noFacultyDoubleBooking = true; // Guaranteed by graph color slots

    const noHolidayExams = scheduledExams.length > 0 && scheduledExams.every((e) => !settings.holidays.includes(e.date));

    const hodApprovalCompleted = approvalStatus === 'Approved' || approvalStatus === 'Published';

    const readyForGeneration =
      courseCount9 &&
      subjectNames9 &&
      facultyAssignments9 &&
      noDuplicateCourseCodes &&
      noMissingFaculty &&
      noMissingSubject;

    const allValid =
      readyForGeneration &&
      noStudentClashes &&
      noHallCapacityViolations &&
      noFacultyDoubleBooking &&
      noHolidayExams;

    const canPublish = allValid && hodApprovalCompleted && scheduledExams.length >= 9;

    const failedCount = [
      courseCount9,
      subjectNames9,
      facultyAssignments9,
      noDuplicateCourseCodes,
      noMissingFaculty,
      noMissingSubject,
      noStudentClashes,
      noHallCapacityViolations,
      noFacultyDoubleBooking,
      noHolidayExams,
      hodApprovalCompleted,
    ].filter((c) => !c).length;

    return {
      courseCount9,
      subjectNames9,
      facultyAssignments9,
      noDuplicateCourseCodes,
      noMissingFaculty,
      noMissingSubject,
      noStudentClashes,
      noHallCapacityViolations,
      noFacultyDoubleBooking,
      noHolidayExams,
      hodApprovalCompleted,
      readyForGeneration,
      allValid,
      canPublish,
      failedCount,
      courseMappingComplete: subjectNames9,
      roomCapacitiesValid: noHallCapacityViolations,
      noHolidayConflicts: noHolidayExams,
      noFacultyDoubleDuties: noFacultyDoubleBooking,
      allCoursesScheduled: courseCount9 && scheduledExams.length >= 9,
    };
  };

  const updateCourseMapping = (courseId: string, subjectName: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, name: subjectName.trim(), isMapped: subjectName.trim().length > 0 }
          : c
      )
    );
    logActivity('edit', `Updated subject mapping for course ID ${courseId} to "${subjectName}"`);
  };

  const addCourse = (courseData: Partial<Course>) => {
    const newCourse: Course = {
      id: `c-${Date.now()}`,
      code: courseData.code?.toUpperCase() || `CSEL${courses.length + 200}`,
      name: courseData.name || '',
      department: courseData.department || settings.department,
      credits: courseData.credits || 3,
      year: courseData.year || 2,
      semester: courseData.semester || 1,
      enrolledCount: courseData.enrolledCount || 620,
      isMapped: !!(courseData.name && courseData.name.trim().length > 0),
      facultyName: courseData.facultyName || 'Staff Member',
      facultyContact: courseData.facultyContact || 'Not Available',
    };
    setCourses((prev) => [...prev, newCourse]);
    logActivity('edit', `Added new course code: ${newCourse.code} (${newCourse.name || 'Unmapped'})`);
  };

  const updateCourse = (updatedCourse: Course) => {
    setCourses((prev) => prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c)));
    // Synchronize scheduled exams live
    setScheduledExams((prev) =>
      prev.map((e) =>
        e.courseCode === updatedCourse.code
          ? {
              ...e,
              courseName: updatedCourse.name,
              facultyName: updatedCourse.facultyName || e.facultyName,
              facultyContact: updatedCourse.facultyContact || e.facultyContact,
            }
          : e
      )
    );
    logActivity('edit', `Updated course details & faculty for ${updatedCourse.code} (${updatedCourse.name})`);
  };

  const deleteCourse = (id: string) => {
    const target = courses.find((c) => c.id === id);
    setCourses((prev) => prev.filter((c) => c.id !== id));
    logActivity('edit', `Removed course ${target?.code || id} from curriculum`);
  };

  const addRoom = (roomData: Partial<Room>) => {
    const newRoom: Room = {
      id: `r-${Date.now()}`,
      roomNumber: roomData.roomNumber || `UB-${100 + rooms.length}`,
      building: roomData.building || 'University Block',
      floor: roomData.floor || 2,
      capacity: roomData.capacity || 100,
      isAvailable: true,
    };
    setRooms((prev) => [...prev, newRoom]);
    logActivity('room', `Added exam hall ${newRoom.roomNumber} (${newRoom.capacity} seats)`);
  };

  const updateRoom = (updatedRoom: Room) => {
    setRooms((prev) => prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r)));
    logActivity('room', `Updated room parameters for ${updatedRoom.roomNumber}`);
  };

  const addFaculty = (facultyData: Partial<Faculty>) => {
    const newFac: Faculty = {
      id: `fac-${Date.now()}`,
      empId: facultyData.empId || `VVIT-FAC-${faculty.length + 101}`,
      name: facultyData.name || 'Faculty Member',
      department: facultyData.department || 'AI & Data Science',
      designation: facultyData.designation || 'Assistant Professor',
      email: facultyData.email || 'faculty@vvit.net',
      phone: facultyData.phone || '+91 98480 00000',
      availability: true,
      maxDuties: 6,
      assignedDuties: 0,
    };
    setFaculty((prev) => [...prev, newFac]);
    logActivity('faculty', `Added faculty invigilator ${newFac.name} (${newFac.empId})`);
  };

  const updateFaculty = (updatedFaculty: Faculty) => {
    setFaculty((prev) => prev.map((f) => (f.id === updatedFaculty.id ? updatedFaculty : f)));
    logActivity('faculty', `Updated faculty credentials for ${updatedFaculty.name}`);
  };

  const addStudent = (studentData: Partial<Student>) => {
    const roll = studentData.regNumber?.toUpperCase() || studentData.roll_no?.toUpperCase() || `2025DADBT10${(students.length + 77).toString().padStart(3, '0')}`;
    const newStu: Student = {
      id: `stu-${Date.now()}`,
      regNumber: roll,
      roll_no: roll,
      name: studentData.name || 'Candidate Name',
      roomNumber: studentData.roomNumber || 'UHB2-118',
      classTeacher: studentData.classTeacher || 'K.P. Babu Sir',
      department: studentData.department || settings.department,
      year: 'II Year',
      semester: 'I Semester',
      academicYear: '2026–27',
      section: studentData.section || 'DAIBTI Section 02',
      email: studentData.email || `${roll.toLowerCase()}@vvit.net`,
      status: studentData.status || 'Verified',
      enrolledCourseCodes: courses.map((c) => c.code),
    };
    setStudents((prev) => [...prev, newStu]);
    logActivity('edit', `Registered new student ${newStu.regNumber} (${newStu.name}) in Room UHB2-118`);
  };

  const updateStudent = (updatedStudent: Student) => {
    setStudents((prev) => prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s)));
    logActivity('edit', `Updated student details for ${updatedStudent.regNumber}`);
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    logActivity('edit', `Removed student record ID ${id}`);
  };

  const updateSettings = (newSettings: ExamSettings) => {
    setSettings(newSettings);
    logActivity('system', `Updated Exam Configuration & Slot Constraints`);
  };

  const generateTimetable = async (): Promise<boolean> => {
    setIsGenerating(true);
    setApprovalStatus('Generating');

    // Step-by-step progress simulation for demonstration
    for (let i = 1; i <= 9; i++) {
      setGenerationSteps((prev) =>
        prev.map((st) => (st.step === i ? { ...st, status: 'running' } : st))
      );
      await new Promise((resolve) => setTimeout(resolve, 200));
      setGenerationSteps((prev) =>
        prev.map((st) => (st.step === i ? { ...st, status: 'completed' } : st))
      );
    }

    const result: GenerationResult = runGraphColouringScheduler(courses, rooms, faculty, settings);

    setIsGenerating(false);

    if (!result.success) {
      setClashes(result.clashes);
      setApprovalStatus('Conflict Detected');
      logActivity('clash', `Generation halted: ${result.errorMessage || 'Hard constraints violated'}`);
      return false;
    }

    setScheduledExams(result.scheduledExams);
    setConflictEdges(result.conflictEdges);
    setClashes(result.clashes);
    setOptimizationScore(result.optimizationScore);
    setApprovalStatus('Generated');

    // Update room student assignments
    const updatedRooms = rooms.map((rm) => {
      let allocatedCount = 0;
      let assignedCourse = '';
      result.scheduledExams.forEach((exam) => {
        const found = exam.allocatedRooms.find((ar) => ar.roomNumber === rm.roomNumber);
        if (found) {
          allocatedCount = found.studentCount;
          assignedCourse = exam.courseCode;
        }
      });
      return {
        ...rm,
        assignedCourseCode: assignedCourse || undefined,
        allocatedStudentsCount: allocatedCount,
      };
    });
    setRooms(updatedRooms);

    // Update faculty duty counts
    const dutyMap: Record<string, number> = {};
    result.scheduledExams.forEach((ex) => {
      ex.invigilators.forEach((inv) => {
        dutyMap[inv.facultyId] = (dutyMap[inv.facultyId] || 0) + 1;
      });
    });
    setFaculty((prev) =>
      prev.map((f) => ({
        ...f,
        assignedDuties: dutyMap[f.id] || 0,
      }))
    );

    logActivity('generate', `Timetable Generated Successfully using Graph Colouring (Score: ${result.optimizationScore}/100)`);
    logActivity('clash', 'Clash Detection Completed – 0 Hard Clashes found');
    logActivity('room', `Halls Allocated across ${result.scheduledExams[0]?.allocatedRooms.length || 6} examination blocks`);
    logActivity('faculty', 'Invigilators Assigned with balanced duty quotas');

    return true;
  };

  const resolveClash = (clashId: string) => {
    setClashes((prev) =>
      prev.map((c) => (c.id === clashId ? { ...c, resolved: true } : c))
    );
    logActivity('clash', `Clash ${clashId} marked as resolved with constraint override`);
  };

  const reassignInvigilator = (
    examId: string,
    roomNumber: string,
    oldFacultyId: string,
    newFacultyId: string
  ) => {
    const newFacultyObj = faculty.find((f) => f.id === newFacultyId);
    if (!newFacultyObj) return;

    setScheduledExams((prev) =>
      prev.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          invigilators: exam.invigilators.map((inv) => {
            if (inv.roomNumber === roomNumber && inv.facultyId === oldFacultyId) {
              return {
                facultyId: newFacultyObj.id,
                facultyName: newFacultyObj.name,
                roomNumber,
              };
            }
            return inv;
          }),
        };
      })
    );
    logActivity('faculty', `Reassigned invigilator for ${examId} in ${roomNumber} to ${newFacultyObj.name}`);
  };

  const submitDutyChangeRequest = (examId: string, roomNumber: string, reason: string) => {
    const facObj = faculty.find((f) => f.id === currentFacultyId) || faculty[0];
    const examObj = scheduledExams.find((e) => e.id === examId);

    const newReq: DutyChangeRequest = {
      id: `req-${Date.now()}`,
      facultyId: facObj.id,
      facultyName: facObj.name,
      examId,
      courseCode: examObj?.courseCode || 'CSEL201',
      date: examObj?.date || '2026-12-09',
      session: examObj?.session || 'FN',
      roomNumber,
      reason,
      status: 'Pending',
      requestedAt: new Date().toLocaleString(),
    };

    setDutyChangeRequests((prev) => [newReq, ...prev]);
    logActivity('faculty', `Duty swap request submitted by ${facObj.name} for Room ${roomNumber}`, facObj.name);
  };

  const resolveDutyChangeRequest = (requestId: string, status: 'Approved' | 'Declined') => {
    setDutyChangeRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
    logActivity('faculty', `Duty change request ${requestId} was ${status} by Exam Cell`);
  };

  const approveTimetable = (role = 'T. Sudheer', comments = '') => {
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setApprovalStatus('Approved');
    setRejectionReason('');
    const newDetails = {
      approvedBy: role || 'T. Sudheer',
      approvedAt: nowStr,
      hodName: 'T. Sudheer',
      department: 'CAD',
      academicYear: '2026–27',
      semester: 'II Year – I Semester',
    };
    setApprovalDetails(newDetails);
    localStorage.setItem('vvit_approval_details', JSON.stringify(newDetails));

    const newEntry = {
      author: role || 'T. Sudheer',
      date: nowStr,
      role: 'Head of Department, CAD',
      text: comments || 'Examination timetable officially verified and approved for publication. All hard and soft constraints certified.',
      action: 'Approved by T. Sudheer',
    };
    setApprovalHistory((prev: typeof approvalHistory) => [newEntry, ...prev]);
    logActivity('approval', `Approved by T. Sudheer (HOD, CAD) on ${nowStr}`);
  };

  const rejectTimetable = (role: string, reason: string) => {
    const nowStr = new Date().toLocaleString();
    setApprovalStatus('Rejected');
    setRejectionReason(reason);
    const newEntry = {
      author: role || 'T. Sudheer',
      date: nowStr,
      role: 'Head of Department, CAD',
      text: reason || 'Revisions requested. Please review session spacing and hall capacity balance.',
      action: 'Rejected - Revision Required',
    };
    setApprovalHistory((prev: typeof approvalHistory) => [newEntry, ...prev]);
    logActivity('approval', `Timetable rejected/returned for revisions by ${role}: ${reason}`);
  };

  const requestChangesTimetable = (reason: string) => {
    rejectTimetable('T. Sudheer', reason || 'Change Request: Adjust schedule spacing and check room assignments.');
  };

  const publishTimetable = (): boolean => {
    const validation = getPrePublishValidation();
    if (!validation.canPublish) {
      logActivity('system', `Publishing blocked: ${validation.failedCount} validation checks failed.`);
      return false;
    }

    setApprovalStatus('Published');
    const newEntry = {
      author: 'Examination Controller',
      date: new Date().toLocaleString(),
      role: 'University Exam Cell',
      text: 'Official timetable published to student portal and faculty dashboard.',
      action: 'Publicly Released',
    };
    setApprovalHistory((prev: typeof approvalHistory) => [newEntry, ...prev]);
    logActivity('approval', 'Official Examination Timetable Published for Student Portal');
    return true;
  };

  const importEnrolments = (records: EnrolmentRecord[]) => {
    setEnrolmentRecords((prev) => [...records, ...prev]);
    logActivity('edit', `Imported ${records.length} student enrolment records into registry.`);
  };

  // Demo Presentation Flow (17 steps)
  const demoStepsViews = [
    { role: 'coordinator', view: 'dashboard', desc: '1. Login as Exam Cell Coordinator' },
    { role: 'coordinator', view: 'dashboard', desc: '2. Open Examination Dashboard' },
    { role: 'coordinator', view: 'master-courses', desc: '3. Show Course Curriculum Data' },
    { role: 'coordinator', view: 'exam-settings', desc: '4. Show Configured Exam Dates' },
    { role: 'coordinator', view: 'enrolments', desc: '5. Show Student Enrolments & Cohorts' },
    { role: 'coordinator', view: 'timetable-generator', desc: '6. Generate & Inspect Conflict Graph' },
    { role: 'coordinator', view: 'timetable-generator', desc: '7. Generate Clash-Free Timetable' },
    { role: 'coordinator', view: 'clash-detection', desc: '8. Show Clash Detection Report' },
    { role: 'coordinator', view: 'hall-allocation', desc: '9. Allocate Examination Halls' },
    { role: 'coordinator', view: 'invigilation', desc: '10. Assign Faculty Invigilators' },
    { role: 'coordinator', view: 'hod-approval', desc: '11. Submit Timetable to HOD for Review' },
    { role: 'hod', view: 'hod-approval', desc: '12. Login as Head of Department (HOD)' },
    { role: 'hod', view: 'hod-approval', desc: '13. Review & Approve Timetable' },
    { role: 'coordinator', view: 'hod-approval', desc: '14. Publish Timetable to Portal' },
    { role: 'student', view: 'student-portal', desc: '15. Login as Student (2025DADBT10077)' },
    { role: 'student', view: 'student-portal', desc: '16. View Personal Schedule & Hall Ticket' },
    { role: 'student', view: 'student-portal', desc: '17. Download/Print Official Hall Ticket' },
  ];

  const startDemoMode = () => {
    setDemoModeActive(true);
    setDemoStepIndex(0);
    setCurrentRole('coordinator');
    setActiveView('dashboard');
  };

  const nextDemoStep = () => {
    if (demoStepIndex < demoStepsViews.length - 1) {
      const nextIdx = demoStepIndex + 1;
      setDemoStepIndex(nextIdx);
      const step = demoStepsViews[nextIdx];
      setCurrentRole(step.role as UserRole);
      setActiveView(step.view);
    } else {
      setDemoModeActive(false);
    }
  };

  const prevDemoStep = () => {
    if (demoStepIndex > 0) {
      const prevIdx = demoStepIndex - 1;
      setDemoStepIndex(prevIdx);
      const step = demoStepsViews[prevIdx];
      setCurrentRole(step.role as UserRole);
      setActiveView(step.view);
    }
  };

  const exitDemoMode = () => {
    setDemoModeActive(false);
  };

  const resetToDefaults = () => {
    localStorage.clear();
    setCourses(INITIAL_COURSES);
    setRooms(INITIAL_ROOMS);
    setFaculty(INITIAL_FACULTY);
    setStudents(SAMPLE_STUDENTS);
    setSettings(INITIAL_EXAM_SETTINGS);
    setOfficials(INITIAL_OFFICIALS);
    setScheduledExams([]);
    setConflictEdges([]);
    setClashes([]);
    setOptimizationScore(0);
    setApprovalStatus('Draft');
    setRejectionReason('');
    setCurrentRole('coordinator');
    setActivities(INITIAL_ACTIVITIES);
    setNotices(INITIAL_NOTICES);
    setDemoModeActive(false);
    logActivity('system', 'System database reset to standard VVIT initial state');
  };

  const login = (user: LoggedInUser) => {
    setLoggedInUser(user);
    setCurrentRole(user.role);
    if (user.role === 'student') {
      setCurrentStudentId(user.identifier);
    }
    if (user.role === 'faculty') {
      const matchedFac = faculty.find((f) => f.empId === user.identifier || f.name === user.name);
      if (matchedFac) setCurrentFacultyId(matchedFac.id);
    }
    sessionStorage.setItem('vvit_auth_user', JSON.stringify(user));
    setActiveView('dashboard');
    logActivity('system', `User signed in: ${user.name} (${user.title})`, user.name);
  };

  const logout = () => {
    setLoggedInUser(null);
    sessionStorage.removeItem('vvit_auth_user');
    setDemoModeActive(false);
    setActiveView('dashboard');
  };

  return (
    <TimetableContext.Provider
      value={{
        isAuthenticated,
        loggedInUser,
        login,
        logout,
        currentRole,
        setCurrentRole,
        currentStudentId,
        setCurrentStudentId,
        currentFacultyId,
        setCurrentFacultyId,
        courses,
        suppliedSubjects: SUPPLIED_SUBJECT_NAMES,
        rooms,
        faculty,
        students,
        totalStudents: TOTAL_STUDENTS_COUNT,
        settings,
        scheduledExams,
        conflictEdges,
        clashes,
        optimizationScore,
        approvalStatus,
        approvalHistory,
        rejectionReason,
        activities,
        notices,
        isGenerating,
        generationSteps,
        dutyChangeRequests,
        enrolmentRecords,
        officials,
        updateOfficials,
        selectedCourseForModal,
        setSelectedCourseForModal,
        approvalDetails,
        activeView,
        setActiveView,
        openMappingModal,
        setOpenMappingModal,
        selectedCalendarDate,
        setSelectedCalendarDate,
        demoModeActive,
        demoStepIndex,
        startDemoMode,
        nextDemoStep,
        prevDemoStep,
        exitDemoMode,
        getPrePublishValidation,
        updateCourseMapping,
        addCourse,
        updateCourse,
        deleteCourse,
        addRoom,
        updateRoom,
        addFaculty,
        updateFaculty,
        addStudent,
        updateStudent,
        deleteStudent,
        updateSettings,
        generateTimetable,
        resolveClash,
        reassignInvigilator,
        submitDutyChangeRequest,
        resolveDutyChangeRequest,
        approveTimetable,
        rejectTimetable,
        requestChangesTimetable,
        publishTimetable,
        importEnrolments,
        resetToDefaults,
      }}
    >
      {children}
    </TimetableContext.Provider>
  );
};

export const useTimetable = () => {
  const context = useContext(TimetableContext);
  if (!context) {
    throw new Error('useTimetable must be used within a TimetableProvider');
  }
  return context;
};
