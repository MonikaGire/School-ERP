import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Layout from '@/components/layout/Layout'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
// Students
import StudentListPage from '@/pages/students/StudentListPage'
import StudentFormPage from '@/pages/students/StudentFormPage'
import StudentProfilePage from '@/pages/students/StudentProfilePage'
// Staff
import StaffListPage from '@/pages/staff/StaffListPage'
import StaffFormPage from '@/pages/staff/StaffFormPage'
import StaffProfilePage from '@/pages/staff/StaffProfilePage'
// Academic
import AcademicYearsPage from '@/pages/academic/AcademicYearsPage'
import ClassesPage from '@/pages/academic/ClassesPage'
import SectionsPage from '@/pages/academic/SectionsPage'
import SubjectsPage from '@/pages/academic/SubjectsPage'
// Enrollment
import EnrollmentPage from '@/pages/enrollment/EnrollmentPage'
// Attendance
import StudentAttendancePage from '@/pages/attendance/StudentAttendancePage'
import StaffAttendancePage from '@/pages/attendance/StaffAttendancePage'
// Exams
import ExamsPage from '@/pages/exams/ExamsPage'
import ExamMarksPage from '@/pages/exams/ExamMarksPage'
import ReportCardsPage from '@/pages/exams/ReportCardsPage'
// Fees
import FeeStructurePage from '@/pages/fees/FeeStructurePage'
import FeeCollectPage from '@/pages/fees/FeeCollectPage'
import FeePaymentsPage from '@/pages/fees/FeePaymentsPage'
import FeeDuesPage from '@/pages/fees/FeeDuesPage'
// Timetable
import TimetablePage from '@/pages/timetable/TimetablePage'
// Library
import LibraryBooksPage from '@/pages/library/LibraryBooksPage'
import LibraryIssuesPage from '@/pages/library/LibraryIssuesPage'
import LibraryIssuePage from '@/pages/library/LibraryIssuePage'
import LibraryReturnPage from '@/pages/library/LibraryReturnPage'
// Transport
import TransportRoutesPage from '@/pages/transport/TransportRoutesPage'
import TransportVehiclesPage from '@/pages/transport/TransportVehiclesPage'
// Hostel
import HostelRoomsPage from '@/pages/hostel/HostelRoomsPage'
import HostelAllotmentsPage from '@/pages/hostel/HostelAllotmentsPage'
// Admissions
import AdmissionsPage from '@/pages/admission/AdmissionsPage'
// HR
import HRAttendancePage from '@/pages/hr/HRAttendancePage'
import HRLeavesPage from '@/pages/hr/HRLeavesPage'
import HRSalaryPage from '@/pages/hr/HRSalaryPage'
// Notices
import NoticesPage from '@/pages/notices/NoticesPage'
// Reports
import ReportsPage from '@/pages/reports/ReportsPage'
// Settings
import ProfilePage from '@/pages/settings/ProfilePage'
import SchoolSettingsPage from '@/pages/settings/SchoolSettingsPage'
import RolesPage from '@/pages/settings/RolesPage'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/dashboard" replace /> : children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        {/* Students */}
        <Route path="students" element={<StudentListPage />} />
        <Route path="students/new" element={<StudentFormPage />} />
        <Route path="students/:id" element={<StudentProfilePage />} />
        <Route path="students/:id/edit" element={<StudentFormPage />} />
        {/* Staff */}
        <Route path="staff" element={<StaffListPage />} />
        <Route path="staff/new" element={<StaffFormPage />} />
        <Route path="staff/:id" element={<StaffProfilePage />} />
        <Route path="staff/:id/edit" element={<StaffFormPage />} />
        {/* Academic */}
        <Route path="academic-years" element={<AcademicYearsPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="sections" element={<SectionsPage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        {/* Enrollment */}
        <Route path="enrollment" element={<EnrollmentPage />} />
        {/* Attendance */}
        <Route path="attendance/students" element={<StudentAttendancePage />} />
        <Route path="attendance/staff" element={<StaffAttendancePage />} />
        {/* Exams */}
        <Route path="exams" element={<ExamsPage />} />
        <Route path="exams/:id/marks" element={<ExamMarksPage />} />
        <Route path="exams/report-cards" element={<ReportCardsPage />} />
        {/* Timetable */}
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="timetable/manage" element={<TimetablePage />} />
        <Route path="timetable/staff-view" element={<TimetablePage />} />
        {/* Fees */}
        <Route path="fees/structure" element={<FeeStructurePage />} />
        <Route path="fees/collect" element={<FeeCollectPage />} />
        <Route path="fees/payments" element={<FeePaymentsPage />} />
        <Route path="fees/dues" element={<FeeDuesPage />} />
        {/* Library */}
        <Route path="library/books" element={<LibraryBooksPage />} />
        <Route path="library/issues" element={<LibraryIssuesPage />} />
        <Route path="library/issue" element={<LibraryIssuePage />} />
        <Route path="library/return" element={<LibraryReturnPage />} />
        {/* Transport */}
        <Route path="transport/routes" element={<TransportRoutesPage />} />
        <Route path="transport/vehicles" element={<TransportVehiclesPage />} />
        {/* Hostel */}
        <Route path="hostel/rooms" element={<HostelRoomsPage />} />
        <Route path="hostel/allotments" element={<HostelAllotmentsPage />} />
        {/* Admissions */}
        <Route path="admissions" element={<AdmissionsPage />} />
        {/* HR */}
        <Route path="hr/attendance" element={<HRAttendancePage />} />
        <Route path="hr/leaves" element={<HRLeavesPage />} />
        <Route path="hr/salary" element={<HRSalaryPage />} />
        {/* Notices */}
        <Route path="notices" element={<NoticesPage />} />
        <Route path="notices/new" element={<NoticesPage />} />
        {/* Reports */}
        <Route path="reports" element={<ReportsPage />} />
        {/* Settings */}
        <Route path="settings/profile" element={<ProfilePage />} />
        <Route path="settings/school" element={<SchoolSettingsPage />} />
        <Route path="settings/roles" element={<RolesPage />} />
        <Route path="settings/academic" element={<AcademicYearsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
