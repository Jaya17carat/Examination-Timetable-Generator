/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Bell,
  Menu,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

const OFFICIAL_LOGO_URL = '/assets/aistudio/Screenshot_2025-12-14_095321_26e7b1aa.png';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

const VIEW_TITLES: Record<string, string> = {
  dashboard: 'Examination Dashboard',
  'master-students': 'Student Master Registry',
  'master-data': 'Academic Data Management',
  'master-departments': 'Departments',
  'master-courses': 'Course Curriculum',
  'master-faculty': 'Faculty Directory',
  'master-rooms': 'Campus Blocks & Halls',
  enrolments: 'Student Enrolments',
  'exam-settings': 'Exam Schedule Settings',
  'timetable-generator': 'Timetable Generator',
  'clash-detection': 'Clash Detection',
  'hall-allocation': 'Hall Allocation',
  invigilation: 'Invigilation Roster',
  'hod-approval': 'HOD Approval Workflow',
  'published-timetable': 'Published Timetable',
  'student-portal': 'My Admit Card',
  'faculty-portal': 'My Duty Portal',
  reports: 'Reports & Export',
  settings: 'System Settings',
};

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const {
    notices,
    activeView,
    setActiveView,
    setOpenMappingModal,
    loggedInUser,
    currentRole,
    setCurrentRole,
    logout,
  } = useTimetable();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notices.length;
  const pageTitle = VIEW_TITLES[activeView] || 'Examination Portal';
  const canSwitchRoles = loggedInUser?.role === 'admin' || loggedInUser?.role === 'coordinator';

  return (
    <header className="w-full bg-white border-b border-zinc-200 sticky top-0 z-30 no-print">
      <div className="flex items-center justify-between gap-4 px-4 lg:px-8 h-16">
        {/* Left: Mobile menu + Official Logo + Active Section */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onToggleMobileSidebar}
            className="p-2 -ml-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 min-w-0">
            <img
              src={OFFICIAL_LOGO_URL}
              alt="VVIT University Official Logo"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain shrink-0 lg:hidden"
            />
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-bold text-zinc-900 whitespace-nowrap shrink-0">
                VVIT University
              </span>
              <span className="text-zinc-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="text-zinc-600 font-medium truncate hidden sm:inline">
                {pageTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Notifications & Signed-In Account */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline text-xs font-mono text-zinc-500 whitespace-nowrap">
            Dec 2026 Session
          </span>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="relative p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F37021] ring-2 ring-white" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-zinc-200 p-4 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                  <span className="font-bold text-sm text-zinc-900">Notifications</span>
                  <span className="text-xs font-mono text-zinc-500">
                    {notices.length} active
                  </span>
                </div>

                <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto">
                  {notices.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-lg border text-xs ${
                        n.type === 'warning'
                          ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {n.type === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-[#F37021] shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-xs text-zinc-900">{n.title}</p>
                          <p className="text-[11px] mt-0.5 leading-relaxed text-zinc-600">{n.message}</p>
                          {n.actionLabel && (
                            <button
                              onClick={() => {
                                setShowNotifications(false);
                                if (n.actionKey === 'open-mapping') setOpenMappingModal(true);
                                else if (n.actionKey === 'view-settings') setActiveView('exam-settings');
                                else if (n.actionKey === 'view-halls') setActiveView('hall-allocation');
                                else if (n.actionKey === 'view-students') setActiveView('master-students');
                                else if (n.actionKey === 'open-generator') setActiveView('timetable-generator');
                              }}
                              className="mt-2 text-[11px] font-semibold text-[#D95B12] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <span>{n.actionLabel}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Account Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 transition-colors text-left bg-white cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-[#F37021] text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
                {(loggedInUser?.name || currentRole)[0]}
              </div>
              <div className="hidden sm:block max-w-[160px]">
                <p className="text-xs font-semibold text-zinc-900 leading-tight truncate">
                  {loggedInUser?.name || 'Exam Cell User'}
                </p>
                <p className="text-[10px] text-zinc-500 leading-none truncate mt-0.5 font-mono">
                  {loggedInUser?.identifier || currentRole}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-zinc-200 p-2 z-50">
                <div className="px-3 py-2.5 border-b border-zinc-100">
                  <p className="text-xs font-bold text-zinc-900 truncate">
                    {loggedInUser?.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {loggedInUser?.title} · <span className="font-mono">{loggedInUser?.identifier}</span>
                  </p>
                </div>

                {canSwitchRoles && (
                  <div className="py-1.5 border-b border-zinc-100 space-y-0.5">
                    <p className="px-3 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Preview Role View
                    </p>
                    {[
                      { role: 'coordinator', title: 'Examination Cell', targetView: 'dashboard' },
                      { role: 'admin', title: 'Administrator', targetView: 'master-courses' },
                      { role: 'hod', title: 'HOD (CAD)', targetView: 'hod-approval' },
                      { role: 'faculty', title: 'Faculty Portal', targetView: 'faculty-portal' },
                      { role: 'student', title: 'Student Portal', targetView: 'student-portal' },
                    ].map((item) => (
                      <button
                        key={item.role}
                        onClick={() => {
                          setCurrentRole(item.role as any);
                          setShowProfileMenu(false);
                          setActiveView(item.targetView);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          currentRole === item.role
                            ? 'bg-[#FFF4EC] text-[#D95B12] font-semibold'
                            : 'text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-1.5">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out to Login</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
