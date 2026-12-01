import { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Route, Routes, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import LoadingState from './components/LoadingState';
import Home from './pages/Home';
import Scanner from './pages/Scanner';
import AnalysisReport from './pages/AnalysisReport';
import History from './pages/History';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const BulkScanner = lazy(() => import('./pages/BulkScanner'));
const Awareness = lazy(() => import('./pages/Awareness'));
const ModelPerformance = lazy(() => import('./pages/ModelPerformance'));
const About = lazy(() => import('./pages/About'));

function NotFound() {
  return (
    <div className="pg-card p-10 text-center space-y-3">
      <h1 className="text-2xl font-bold text-[#14213D]">Page Not Found</h1>
      <p className="text-sm text-[#64748B]">
        The requested route does not exist in PhishGuard AI.
      </p>
      <Link to="/" className="pg-btn-primary inline-flex">
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#172033]">
        <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <div className="flex flex-1">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <div className="flex-1 flex flex-col min-w-0">
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
              <Suspense fallback={<LoadingState message="Loading view..." />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/scanner" element={<Scanner />} />
                  <Route path="/report/:id" element={<AnalysisReport />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/bulk-scanner" element={<BulkScanner />} />
                  <Route path="/awareness" element={<Awareness />} />
                  <Route path="/model-performance" element={<ModelPerformance />} />
                  <Route path="/about" element={<About />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>

            <Footer />
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}
