import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/layout/ProtectedRoute'
import DashboardPage from '../pages/user/DashboardPage'
import CandidatesPage from '../pages/public/CandidatesPage'
import EventDetailPage from '../pages/public/EventDetailPage'
import EventListPage from '../pages/public/EventListPage'
import LandingPage from '../pages/public/LandingPage'
import LeaderboardPage from '../pages/public/LeaderboardPage'
import LoginPage from '../pages/public/LoginPage'
import RegisterPage from '../pages/public/RegisterPage'
import NotFoundPage from '../pages/NotFoundPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/event" element={<EventListPage />} />
      <Route path="/event/:slug" element={<EventDetailPage />} />
      <Route path="/kandidat" element={<CandidatesPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
