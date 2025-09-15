import { BrowserRouter, Routes, Route } from "react-router";
import { lazy, Suspense } from 'react';
import { DashboardLayout } from "../layouts/dashboard-layout";
import { AuthLayout } from "../layouts/auth-layout";
import { ProtectedRoute } from "./protected-route";

const TaskManagement = lazy(() => import("../components/features/tasks/task-management").then(module => ({ default: module.TaskManagement })));
const CalendarView = lazy(() => import("../components/calendar-view").then(module => ({ default: module.CalendarView })));
const StudentInfo = lazy(() => import("../components/student-info").then(module => ({ default: module.StudentInfo })));
const AnalyticsDashboard = lazy(() => import("../components/features/analytics/analytics-dashboard").then(module => ({ default: module.AnalyticsDashboard })));
const LoginPage = lazy(() => import("../components/features/auth/login-page"));
const RegisterPage = lazy(() => import("../components/features/auth/register-page"));

export default function Router() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="flex items-center justify-center h-screen">Đang tải...</div>}>
        <Routes>
          <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<AnalyticsDashboard />} />
            <Route path="tasks" element={<TaskManagement />} />
            <Route path="calendar" element={<CalendarView />} />
            <Route path="students" element={<StudentInfo />} />
          </Route>
          <Route path="/" element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}