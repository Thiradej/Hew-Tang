import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthProvider from './auth/AuthProvider'
import ProtectedLayout from './auth/ProtectedLayout'
import PageLoading from './components/PageLoading'

// Each page is loaded only when visited, so the first load doesn't pull in every chart
const Dashboard = lazy(() => import("./pages/Dashboard"));
const TradingLog = lazy(() => import("./pages/TradingLog"));
const TradingAnalytics = lazy(() => import("./pages/TradingAnalytics"));
const Expenses = lazy(() => import("./pages/Expenses"));
const Budget = lazy(() => import("./pages/Budget"));
const Login = lazy(() => import("./pages/Login"));

function App(){
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Login />} />
            {/* Everything else requires login */}
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/trading-log" element={<TradingLog />} />
              <Route path="/analytics" element={<TradingAnalytics />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/budget" element={<Budget />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>)
}

export default App;
