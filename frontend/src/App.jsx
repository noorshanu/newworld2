import { BrowserRouter, Route, Routes } from 'react-router-dom'
import GuestLayout from './components/auth/GuestLayout'
import ProtectedLayout from './components/auth/ProtectedLayout'
import Dashboard from './pages/Dashboard'
import Wallet from './pages/Wallet'
import Transfer from './pages/Transfer'
import Chat from './pages/Chat'
import Calls from './pages/Calls'
import Groups from './pages/Groups'
import Mining from './pages/Mining'
import MiningTap from './pages/MiningTap'
import Bridge from './pages/Bridge'
import Stake from './pages/Stake'
import Prediction from './pages/Prediction'
import Ecosystem from './pages/Ecosystem'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import AuthVerify from './pages/AuthVerify'
import ResetPassword from './pages/ResetPassword'

function NotFound() {
  return (
    <div className="min-h-dvh bg-zinc-50 px-4 py-16 text-center dark:bg-zinc-950">
      <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">No route matches this URL.</p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/verify-otp" element={<AuthVerify />} />
        <Route path="/auth/verify-email" element={<AuthVerify />} />

        <Route element={<GuestLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/transfer" element={<Transfer />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/calls" element={<Calls />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/mining" element={<Mining />} />
          <Route path="/mining/play" element={<MiningTap />} />
          <Route path="/bridge" element={<Bridge />} />
          <Route path="/staking" element={<Stake />} />
          <Route path="/prediction" element={<Prediction />} />
          <Route path="/ecosystem" element={<Ecosystem />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
