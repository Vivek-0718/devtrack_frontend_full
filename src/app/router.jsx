import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'
import MainLayout from '../components/layout/MainLayout.jsx'
import RouteError from '../components/ui/RouteError.jsx'
import LoginPage from '../features/auth/pages/LoginPage.jsx'
import RegisterPage from '../features/auth/pages/RegisterPage.jsx'
import DashboardPage from '../features/dashboard/pages/DashboardPage.jsx'
import ProjectsPage from '../features/projects/pages/ProjectsPage.jsx'
import ProjectDetailsPage from '../features/projects/pages/ProjectDetailsPage.jsx'
import TasksPage from '../features/tasks/pages/TasksPage.jsx'
import TaskDetailsPage from '../features/tasks/pages/TaskDetailsPage.jsx'
import BugsPage from '../features/bugs/pages/BugsPage.jsx'
import NotificationsPage from '../features/notifications/pages/NotificationsPage.jsx'
import ProfilePage from '../features/profile/pages/ProfilePage.jsx'
import NotFoundPage from '../components/ui/NotFoundPage.jsx'

function ProtectedRoute({ children }) {
  const location = useLocation()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" replace state={{ from: location }} />
}

function PublicOnlyRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

function TaskBoardRoute() {
  const location = useLocation()
  return <TasksPage key={location.search} />
}

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace />, errorElement: <RouteError /> },
  { path: '/login', element: <PublicOnlyRoute><LoginPage /></PublicOnlyRoute>, errorElement: <RouteError /> },
  { path: '/register', element: <PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>, errorElement: <RouteError /> },
  {
    element: <ProtectedRoute><MainLayout /></ProtectedRoute>,
    errorElement: <RouteError />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/projects', element: <ProjectsPage /> },
      { path: '/projects/:projectId', element: <ProjectDetailsPage /> },
      { path: '/tasks', element: <TaskBoardRoute /> },
      { path: '/tasks/:taskId', element: <TaskDetailsPage /> },
      { path: '/bugs', element: <BugsPage /> },
      { path: '/notifications', element: <NotificationsPage /> },
      { path: '/profile', element: <ProfilePage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
