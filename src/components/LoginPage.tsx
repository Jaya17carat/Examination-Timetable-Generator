/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  User,
  KeyRound,
  ShieldCheck,
  GraduationCap,
  Building2,
  UserCheck,
  ClipboardCheck,
  AlertCircle,
  ArrowRight,
  Wand2,
  Eye,
  EyeOff,
  Mail,
  BadgeCheck,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';
import { UserRole } from '../types';

const OFFICIAL_LOGO_URL = '/assets/aistudio/Screenshot_2025-12-14_095321_26e7b1aa.png';
const OFFICIAL_CAMPUS_URL = '/assets/aistudio/Screenshot_2026-11-09_134838_d79f9c1b.png';

interface RoleOption {
  id: UserRole;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  defaultEmail: string;
  title: string;
  department: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'student',
    label: 'Student',
    shortLabel: 'Student',
    icon: GraduationCap,
    defaultEmail: '',
    title: 'II Year B.Tech Candidate',
    department: 'Artificial Intelligence and Data Science',
  },
  {
    id: 'hod',
    label: 'HOD',
    shortLabel: 'HOD',
    icon: Building2,
    defaultEmail: 'hod.cad@vvit.net',
    title: 'Head of Department, CAD',
    department: 'Artificial Intelligence and Data Science',
  },
  {
    id: 'faculty',
    label: 'Faculty',
    shortLabel: 'Faculty',
    icon: UserCheck,
    defaultEmail: 'kpbabu@vvit.net',
    title: 'Faculty Member',
    department: 'AI & Data Science',
  },
  {
    id: 'admin',
    label: 'Admin',
    shortLabel: 'Admin',
    icon: ShieldCheck,
    defaultEmail: 'admin@vvit.net',
    title: 'University Administrator',
    department: 'Central Administration',
  },
  {
    id: 'coordinator',
    label: 'Examination Cell',
    shortLabel: 'Exam Cell',
    icon: ClipboardCheck,
    defaultEmail: 'examcell@vvit.net',
    title: 'Examination Cell Coordinator',
    department: 'Examination Control Division',
  },
];

export const LoginPage: React.FC = () => {
  const { students, faculty, officials, login } = useTimetable();

  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [rollNumber, setRollNumber] = useState('');
  const [collegeEmail, setCollegeEmail] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [password, setPassword] = useState('VVIT-AUTO-2026');
  const [useAutoPassword, setUseAutoPassword] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeRoleMeta = useMemo(
    () => ROLE_OPTIONS.find((r) => r.id === selectedRole) || ROLE_OPTIONS[0],
    [selectedRole]
  );

  const generateAutoPassword = (role: UserRole, key: string) => {
    const suffix = key.trim().toUpperCase().slice(-5).replace(/[^A-Z0-9]/g, '') || '2026';
    if (role === 'student') return `VVIT-STU-${suffix}`;
    if (role === 'hod') return 'VVIT-HOD-2026';
    if (role === 'faculty') return `VVIT-FAC-${suffix}`;
    if (role === 'admin') return 'VVIT-ADM-2026';
    return 'VVIT-EXM-2026';
  };

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
    const meta = ROLE_OPTIONS.find((r) => r.id === role)!;
    if (role === 'student') {
      setRollNumber('');
      if (useAutoPassword) setPassword(generateAutoPassword('student', '2026'));
    } else {
      setCollegeEmail(meta.defaultEmail);
      setFacultyId(role === 'faculty' ? 'VVIT-FAC-004' : '');
      if (useAutoPassword) {
        setPassword(generateAutoPassword(role, meta.defaultEmail));
      }
    }
    if (!useAutoPassword) {
      setPassword('');
    }
  };

  const handleToggleAutoPassword = () => {
    const next = !useAutoPassword;
    setUseAutoPassword(next);
    setErrorMsg(null);
    if (next) {
      const seed = selectedRole === 'student' ? rollNumber || '2026' : facultyId || collegeEmail || '2026';
      setPassword(generateAutoPassword(selectedRole, seed));
    } else {
      setPassword('');
    }
  };

  // Strict privacy-preserving roll number validation: 2025DADBT10077 to 2025DADBT10151 ONLY
  const validateRollRange = (input: string) => {
    const clean = input.trim().toUpperCase();
    const match = clean.match(/^2025DADBT10(\d{3})$/);
    if (!match) return { valid: false, clean };
    const num = parseInt(match[1], 10);
    if (num < 77 || num > 151) return { valid: false, clean };
    return { valid: true, clean };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedRole === 'student') {
      const { valid, clean } = validateRollRange(rollNumber);
      if (!valid) {
        setErrorMsg(
          'Access restricted: Please enter a valid roll number between 2025DADBT10077 and 2025DADBT10151.'
        );
        return;
      }
      const matchedStudent = students.find((s) => s.regNumber.toUpperCase() === clean);
      if (!matchedStudent) {
        setErrorMsg('Roll number not found in the authorized student cohort.');
        return;
      }
      if (!password.trim()) {
        setErrorMsg('Please enter your password or use the Automated Password option.');
        return;
      }
      login({
        role: 'student',
        name: matchedStudent.name,
        identifier: matchedStudent.regNumber,
        title: `Student · ${matchedStudent.roomNumber}`,
        department: matchedStudent.department,
      });
      return;
    }

    const emailClean = collegeEmail.trim().toLowerCase();
    if (!emailClean || !emailClean.includes('@')) {
      setErrorMsg('Please enter a valid college mail ID (e.g. user@vvit.net).');
      return;
    }

    if (selectedRole === 'faculty') {
      const facIdClean = facultyId.trim().toUpperCase();
      if (!facIdClean) {
        setErrorMsg('Please enter your Faculty ID.');
        return;
      }
      if (!password.trim()) {
        setErrorMsg('Please enter your password or use the Automated Password option.');
        return;
      }
      const matchedFac = faculty.find(
        (f) => f.empId.toUpperCase() === facIdClean || f.email.toLowerCase() === emailClean
      );
      login({
        role: 'faculty',
        name: matchedFac ? matchedFac.name : emailClean.split('@')[0],
        identifier: matchedFac ? matchedFac.empId : facIdClean,
        title: matchedFac ? matchedFac.designation : 'Faculty Invigilator',
        department: matchedFac ? matchedFac.department : 'AI & Data Science',
      });
      return;
    }

    if (!password.trim()) {
      setErrorMsg('Please enter your password or use the Automated Password option.');
      return;
    }

    if (selectedRole === 'hod') {
      login({
        role: 'hod',
        name: officials.hodName || 'T. Sudheer',
        identifier: emailClean,
        title: officials.hodDesignation || 'Head of Department, CAD',
        department: officials.department,
      });
      return;
    }

    if (selectedRole === 'admin') {
      login({
        role: 'admin',
        name: officials.registrar || 'Y. Mallikarjuna Reddy',
        identifier: emailClean,
        title: 'University Administrator',
        department: 'Central Administration',
      });
      return;
    }

    login({
      role: 'coordinator',
      name: officials.timetableInCharge || 'A. Gopi Suresh',
      identifier: emailClean,
      title: 'Examination Cell Coordinator',
      department: 'Examination Control Division',
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F4F5] flex flex-col lg:flex-row">
      {/* Left Institutional Showcase Panel with Official University Image & Official Logo */}
      <div className="relative lg:w-[48%] bg-zinc-900 text-white flex flex-col justify-between overflow-hidden min-h-[280px] lg:min-h-screen">
        <img
          src={OFFICIAL_CAMPUS_URL}
          alt="VVIT University Campus"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-[735.275px] h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-900/55 to-zinc-900/35" />

        {/* Official Logo Header */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center gap-4">
          <div className="bg-white rounded-xl px-3 py-2 shadow-md border border-zinc-200 shrink-0">
            <img
              src={OFFICIAL_LOGO_URL}
              alt="VVIT University Official Logo"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain"
            />
          </div>
        </div>

        {/* Bottom Campus Overview */}
        <div className="relative z-10 p-6 sm:p-10 space-y-4">
          <div className="space-y-2 max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F37021]">
              Examination Control Division
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug text-balance">
              Examination Timetable & Hall Management Portal
            </h1>
            <p className="text-sm text-zinc-200 leading-relaxed">
              Vasireddy Venkatadri International Technological University, Nambur. Unified portal for students, faculty, HODs, administrators, and the examination cell.
            </p>
          </div>

          <div className="pt-4 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-zinc-400 block">Academic Year</span>
              <span className="font-mono font-semibold text-white mt-0.5 block">2026–27</span>
            </div>
            <div>
              <span className="text-zinc-400 block">Exam Cycle</span>
              <span className="font-mono font-semibold text-white mt-0.5 block">07–20 Dec 2026</span>
            </div>
            <div>
              <span className="text-zinc-400 block">Campus Blocks</span>
              <span className="font-semibold text-[#F37021] mt-0.5 block">7 Active Blocks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#F4F4F5]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-100">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
                Sign In
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                VVIT University Examination Portal
              </p>
            </div>
            <img
              src={OFFICIAL_LOGO_URL}
              alt="VVIT University Logo"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain shrink-0"
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Slot 1: Role Selection */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                1. Select Role
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
                {ROLE_OPTIONS.map((role) => {
                  const Icon = role.icon;
                  const isActive = selectedRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleRoleSwitch(role.id)}
                      className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F37021] text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/70'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap truncate max-w-full text-[11px]">
                        {role.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slot 2: Role-Specific Identifier */}
            {selectedRole === 'student' ? (
              <div>
                <label htmlFor="roll-input" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  2. Roll Number
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="roll-input"
                    type="text"
                    value={rollNumber}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setRollNumber(val);
                      setErrorMsg(null);
                      if (useAutoPassword) {
                        setPassword(generateAutoPassword('student', val || '2026'));
                      }
                    }}
                    placeholder="2025DADBT10077"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-mono font-semibold text-zinc-900 bg-white border border-zinc-300 rounded-xl focus:border-[#F37021]"
                    required
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1 font-mono">
                  Accepted range: 2025DADBT10077 to 2025DADBT10151
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="email-input" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    2. College Mail ID
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="email-input"
                      type="email"
                      value={collegeEmail}
                      onChange={(e) => {
                        setCollegeEmail(e.target.value);
                        setErrorMsg(null);
                        if (useAutoPassword) {
                          setPassword(generateAutoPassword(selectedRole, facultyId || e.target.value));
                        }
                      }}
                      placeholder={activeRoleMeta.defaultEmail}
                      autoComplete="email"
                      className="w-full pl-10 pr-4 py-2.5 text-sm text-zinc-900 bg-white border border-zinc-300 rounded-xl focus:border-[#F37021]"
                      required
                    />
                  </div>
                </div>

                {selectedRole === 'faculty' && (
                  <div>
                    <label htmlFor="faculty-id-input" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      3. Faculty ID
                    </label>
                    <div className="relative">
                      <BadgeCheck className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="faculty-id-input"
                        type="text"
                        value={facultyId}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase();
                          setFacultyId(val);
                          setErrorMsg(null);
                          if (useAutoPassword) {
                            setPassword(generateAutoPassword('faculty', val || collegeEmail));
                          }
                        }}
                        placeholder="e.g. VVIT-FAC-004"
                        className="w-full pl-10 pr-4 py-2.5 text-sm font-mono font-semibold text-zinc-900 bg-white border border-zinc-300 rounded-xl focus:border-[#F37021]"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Slot 3 (or 4 for Faculty): Password with Automated Password Option */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password-input" className="text-xs font-semibold text-zinc-700">
                  {selectedRole === 'faculty' ? '4. Password' : '3. Password'}
                </label>
                <button
                  type="button"
                  onClick={handleToggleAutoPassword}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                    useAutoPassword
                      ? 'bg-[#FFF4EC] text-[#D95B12] border-[#FED7BA]'
                      : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'
                  }`}
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{useAutoPassword ? 'Automated Password On' : 'Use Automated Password'}</span>
                </button>
              </div>

              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (useAutoPassword) setUseAutoPassword(false);
                  }}
                  placeholder={useAutoPassword ? 'Automated session passkey' : 'Enter password'}
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm font-mono text-zinc-900 bg-white border border-zinc-300 rounded-xl focus:border-[#F37021]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#F37021] hover:bg-[#D95B12] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <span>Sign In as {activeRoleMeta.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
            <span>VVIT University · Nambur</span>
            <span className="font-mono">AY 2026–27</span>
          </div>
        </div>
      </div>
    </div>
  );
};
