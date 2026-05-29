import { Routes, Route, Navigate } from 'react-router-dom'
import CalendarPage from './pages/public_/CalendarPage'
import ProgramsForDatePage from './pages/public_/ProgramsForDatePage'
import ApplyPage from './pages/public_/ApplyPage'
import MyApplicationsPage from './pages/public_/MyApplicationsPage'
import AdminLogin from './pages/admin/Login'
import AdminLayout from './pages/admin/Layout'
import AdminProgramsPage from './pages/admin/Programs'
import AdminDepartmentsPage from './pages/admin/Departments'
import AdminApplicationsPage from './pages/admin/Applications'

export default function App() {
  return (
    <Routes>
      {/* 공개 (스펙 7절) */}
      <Route path="/" element={<CalendarPage />} />
      <Route path="/date/:date" element={<ProgramsForDatePage />} />
      <Route path="/apply" element={<ApplyPage />} />
      <Route path="/my" element={<MyApplicationsPage />} />

      {/* 관리자 (스펙 7절) */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/applications" replace />} />
        <Route path="applications" element={<AdminApplicationsPage />} />
        <Route path="programs" element={<AdminProgramsPage />} />
        <Route path="departments" element={<AdminDepartmentsPage />} />
      </Route>

      <Route path="*" element={<div style={{ padding: 24 }}>404 Not Found</div>} />
    </Routes>
  )
}
