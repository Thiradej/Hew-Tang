import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { BottomTabs, MobileTopBar, Sidebar } from '../components/AppNav';
import ApiStatus from '../components/ApiStatus';
import LegacyImport from '../components/LegacyImport';
import PageLoading from '../components/PageLoading';
import DataProvider from '../store/DataProvider';
import { useAuth } from './useAuth';

// Wraps every page that needs login. Data is loaded only once signed in and is
// dropped on logout, because DataProvider unmounts with this layout.
function ProtectedLayout() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'checking') return <PageLoading />;
  if (status === 'signedOut') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <DataProvider>
      <div className="min-h-screen lg:flex">
        <Sidebar />
        {/* Bottom padding keeps content clear of the phone tab bar */}
        <div className="flex-1 min-w-0 pb-24 lg:pb-0">
          <MobileTopBar />
          <ApiStatus />
          <LegacyImport />
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </div>
        <BottomTabs />
      </div>
    </DataProvider>
  );
}

export default ProtectedLayout;
