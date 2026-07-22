import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './components/RequireAuth'
import AdminLayout from './components/layout/AdminLayout'
import UserLayout from './components/layout/UserLayout'
import { AuthProvider } from './context/AuthContext'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import BookingDashboard from './pages/admin/BookingDashboard'
import EventManagement from './pages/admin/EventManagement'
import SeatOverview from './pages/admin/SeatOverview'
import TransactionsDashboard from './pages/admin/TransactionsDashboard'
import BookingConfirmation from './pages/user/BookingConfirmation'
import BookingHistory from './pages/user/BookingHistory'
import EventListing from './pages/user/EventListing'
import Login from './pages/user/Login'
import SeatSelection from './pages/user/SeatSelection'
import Signup from './pages/user/Signup'
import WalletDashboard from './pages/user/WalletDashboard'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<UserLayout />}>
            <Route path="/" element={<Navigate to="/events" replace />} />
            <Route path="/events" element={<EventListing />} />
            <Route path="/events/:eventId/seats" element={<SeatSelection />} />
            <Route
              path="/booking/confirm"
              element={
                <RequireAuth>
                  <BookingConfirmation />
                </RequireAuth>
              }
            />
            <Route
              path="/bookings"
              element={
                <RequireAuth>
                  <BookingHistory />
                </RequireAuth>
              }
            />
            <Route
              path="/wallet"
              element={
                <RequireAuth>
                  <WalletDashboard />
                </RequireAuth>
              }
            />
          </Route>

          <Route
            path="/admin"
            element={
              <RequireAuth admin>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="events" element={<EventManagement />} />
            <Route path="seats" element={<SeatOverview />} />
            <Route path="bookings" element={<BookingDashboard />} />
            <Route path="transactions" element={<TransactionsDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/events" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
