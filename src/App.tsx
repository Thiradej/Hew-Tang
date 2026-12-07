import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from './components/Navbar'
import ApiStatus from './components/ApiStatus'
import LegacyImport from './components/LegacyImport'

// Each page is loaded only when visited, so the first load doesn't pull in every chart
const Dashboard = lazy(() => import("./pages/Dashboard"));
const TradingLog = lazy(() => import("./pages/TradingLog"));
const TradingAnalytics = lazy(() => import("./pages/TradingAnalytics"));
const Expenses = lazy(() => import("./pages/Expenses"));
const Budget = lazy(() => import("./pages/Budget"));
const Login = lazy(() => import("./pages/Login"));

function PageLoading() {
  return <div className="min-h-screen bg-cream" aria-busy="true" />;
}

function App(){
  return (
    <BrowserRouter>
      <Navbar />
      <ApiStatus />
      <LegacyImport />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trading-log" element={<TradingLog />} />
          <Route path="/analytics" element={<TradingAnalytics />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </Suspense>
    </BrowserRouter>)
}

export default App;
