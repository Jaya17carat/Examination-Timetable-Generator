/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Database,
  Settings2,
  CalendarCheck2,
  Building2,
  UserCheck,
  CheckCircle2,
  FileSpreadsheet,
  BarChart3,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  BookOpen,
  DoorClosed,
  Layers,
  RotateCcw,
  Users,
} from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

const OFFICIAL_LOGO_URL = '/assets/aistudio/Screenshot_2025-12-14_095321_26e7b1aa.png';

interface SidebarProps {
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, setIsMobileOpen }) => {
  const {
    activeView,
    setActiveView,
    approvalStatus,
    resetToDefaults,
    currentRole,
    logout,
  } = useTimetable();

  const [masterDataOpen, setMasterDataOpen] = useState(false);

  // Streamlined, non-duplicative navigation per role
  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'coordinator', 'hod', 'faculty', 'student'] },
    {
      id: 'master-data',
      label: 'Academic Data',
      icon: Database,
      roles: ['admin', 'coordinator'],
      hasSubmenu: true,
      subItems: [
        { id: 'master-courses', label: 'Courses', icon: BookOpen },
        { id: 'master-students', label: 'Students', icon: Users },
        { id: 'master-faculty', label: 'Faculty', icon: UserCheck },
        { id: 'master-rooms', label: 'Blocks & Rooms', icon: DoorClosed },
        { id: 'master-departments', label: 'Departments', icon: Layers },
      ],
    },
    { id: 'exam-settings', label: 'Exam Settings', icon: Settings2, roles: ['admin', 'coordinator'] },
    { id: 'timetable-generator', label: 'Timetable Generator', icon: CalendarCheck2, roles: ['admin', 'coordinator'] },
    { id: 'hall-allocation', label: 'Hall Allocation', icon: Building2, roles: ['admin', 'coordinator'] },
    { id: 'invigilation', label: 'Invigilation', icon: UserCheck, roles: ['admin', 'coordinator', 'faculty'] },
    {
      id: 'hod-approval',
      label: 'HOD Approval',
      icon: CheckCircle2,
      roles: ['admin', 'coordinator', 'hod'],
      statusText: approvalStatus,
    },
    { id: 'published-timetable', label: 'Published Timetable', icon: FileSpreadsheet, roles: ['admin', 'coordinator', 'hod', 'faculty', 'student'] },
    { id: 'student-portal', label: 'My Admit Card', icon: GraduationCap, roles: ['student'] },
    { id: 'faculty-portal', label: 'My Duty Portal', icon: UserCheck, roles: ['faculty'] },
    { id: 'reports', label: 'Reports & Export', icon: BarChart3, roles: ['admin', 'coordinator', 'hod'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'coordinator'] },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(currentRole));

  const handleNavClick = (id: string) => {
    setActiveView(id);
    if (window.innerWidth < 1024) {
      setIsMobileOpen(false);
    }
  };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-zinc-900 text-zinc-300 flex flex-col border-r border-zinc-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Official Brand / College Logo Area */}
        <div className="p-4 border-b border-zinc-800 flex items-center gap-3 shrink-0">
          <div className="bg-white rounded-lg px-2 py-1 shrink-0 overflow-hidden">
            <img
              src={OFFICIAL_LOGO_URL}
              alt="VVIT University Official Logo"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain"
            />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white tracking-tight leading-none whitespace-nowrap">
              Exam Control
            </p>
            <p className="text-[11px] text-[#F37021] font-medium mt-1 truncate">
              VVIT University
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 text-xs font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isSubItemActive =
              item.hasSubmenu && item.subItems?.some((sub) => sub.id === activeView);
            const isActive = activeView === item.id || isSubItemActive;

            if (item.hasSubmenu) {
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    onClick={() => setMasterDataOpen(!masterDataOpen)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-zinc-800 text-[#F37021] font-semibold'
                        : 'text-zinc-300 hover:bg-zinc-800/70 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {masterDataOpen ? (
                      <ChevronDown className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-400" />
                    )}
                  </button>

                  {masterDataOpen && (
                    <div className="pl-5 pr-1 py-1 space-y-0.5 border-l border-zinc-800 ml-4">
                      {item.subItems?.map((sub) => {
                        const SubIcon = sub.icon;
                        const isCurrent = activeView === sub.id;
                        return (
                          <button
                            key={sub.id}
                            onClick={() => handleNavClick(sub.id)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                              isCurrent
                                ? 'bg-[#F37021] text-white font-semibold'
                                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                            }`}
                          >
                            <SubIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F37021] text-white font-semibold'
                    : 'text-zinc-300 hover:bg-zinc-800/70 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.statusText && (
                  <span
                    className={`text-[10px] font-medium ${
                      isActive ? 'text-white/90' : 'text-zinc-400'
                    }`}
                  >
                    {item.statusText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-zinc-800 bg-zinc-950/50 space-y-1">
          {(currentRole === 'admin' || currentRole === 'coordinator') && (
            <button
              onClick={resetToDefaults}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-400 hover:text-[#F37021] hover:bg-zinc-800/60 rounded-lg transition-colors cursor-pointer"
              title="Reset system state to defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Database</span>
            </button>
          )}

          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800/60 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
