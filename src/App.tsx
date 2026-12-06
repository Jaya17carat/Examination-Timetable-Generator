/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TimetableProvider, useTimetable } from './context/TimetableContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { TimetableGeneratorView } from './components/TimetableGeneratorView';
import { ClashDetectionView } from './components/ClashDetectionView';
import { HallAllocationView } from './components/HallAllocationView';
import { InvigilationView } from './components/InvigilationView';
import { HODApprovalView } from './components/HODApprovalView';
import { PublishedTimetablePortal } from './components/PublishedTimetablePortal';
import { StudentPortalView } from './components/StudentPortalView';
import { FacultyPortalView } from './components/FacultyPortalView';
import { TestingSimulatorView } from './components/TestingSimulatorView';
import { DatabaseSchemaView } from './components/DatabaseSchemaView';
import { ReportsView } from './components/ReportsView';
import { MasterDataView } from './components/MasterDataView';
import { StudentMasterView } from './components/StudentMasterView';
import { EnrolmentsView } from './components/EnrolmentsView';
import { ExamSettingsView } from './components/ExamSettingsView';
import { ExportView } from './components/ExportView';
import { GeneralSettingsView } from './components/GeneralSettingsView';
import { CourseMappingModal } from './components/CourseMappingModal';
import { DemoModeBanner } from './components/DemoModeBanner';
import { CourseDetailsModal } from './components/CourseDetailsModal';

const AppContent: React.FC = () => {
  const { isAuthenticated, activeView, selectedCourseForModal, setSelectedCourseForModal, officials } = useTimetable();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'master-students':
        return <StudentMasterView />;
      case 'master-data':
      case 'master-departments':
      case 'master-courses':
      case 'master-faculty':
      case 'master-rooms':
        return <MasterDataView initialTab={activeView} />;
      case 'enrolments':
        return <EnrolmentsView />;
      case 'exam-settings':
        return <ExamSettingsView />;
      case 'timetable-generator':
        return <TimetableGeneratorView />;
      case 'clash-detection':
        return <ClashDetectionView />;
      case 'hall-allocation':
        return <HallAllocationView />;
      case 'invigilation':
        return <InvigilationView />;
      case 'hod-approval':
        return <HODApprovalView />;
      case 'published-timetable':
        return <PublishedTimetablePortal />;
      case 'student-portal':
        return <StudentPortalView />;
      case 'faculty-portal':
        return <FacultyPortalView />;
      case 'testing-simulator':
        return <TestingSimulatorView />;
      case 'database-schema':
        return <DatabaseSchemaView />;
      case 'reports':
        return <ReportsView />;
      case 'export':
        return <ExportView />;
      case 'settings':
        return <GeneralSettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F5] text-zinc-900 font-sans antialiased flex flex-col">
      <DemoModeBanner />

      <Sidebar isMobileOpen={isMobileSidebarOpen} setIsMobileOpen={setIsMobileSidebarOpen} />

      <div className="lg:pl-64 flex flex-col flex-1 min-w-0">
        <Header onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>

        <footer className="border-t border-zinc-200 bg-white py-5 px-4 sm:px-8 text-xs text-zinc-500 no-print space-y-3">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-zinc-900">VVIT University</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#D95B12]">
                Vasireddy Venkatadri International Technological University, Nambur
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
              <span>AI & Data Science</span>
              <span aria-hidden="true">·</span>
              <span>II Year – I Semester</span>
              <span aria-hidden="true">·</span>
              <span>2026–27</span>
            </div>
          </div>

          <div className="max-w-7xl mx-auto pt-3 border-t border-zinc-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] text-zinc-600">
            <div>
              <span className="text-zinc-400 block text-[10px] font-semibold">Timetable In-Charge</span>
              <span className="font-semibold text-zinc-800">{officials.timetableInCharge}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px] font-semibold">Head of Department</span>
              <span className="font-semibold text-zinc-800">{officials.hodName} ({officials.hodDesignation})</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px] font-semibold">Dean of Academics</span>
              <span className="font-semibold text-zinc-800">{officials.deanAcademics}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px] font-semibold">Registrar</span>
              <span className="font-semibold text-zinc-800">{officials.registrar}</span>
            </div>
          </div>
        </footer>
      </div>

      <CourseMappingModal />

      <CourseDetailsModal
        course={selectedCourseForModal}
        isOpen={!!selectedCourseForModal}
        onClose={() => setSelectedCourseForModal(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <TimetableProvider>
      <AppContent />
    </TimetableProvider>
  );
}
