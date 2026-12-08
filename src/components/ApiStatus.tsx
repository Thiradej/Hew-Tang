import { useData } from '../store/useData';
import { AlertIcon, CloseIcon } from './icons';

// Thin banner above the page: loading state and API errors
function ApiStatus() {
  const { status, error, clearError, reload } = useData();

  if (status === 'loading') {
    return (
      <div role="status" className="flex items-center justify-center gap-2 bg-navy-50 text-navy text-[13px] font-medium py-2">
        <span className="w-3 h-3 rounded-full border-2 border-navy/30 border-t-navy motion-safe:animate-spin" aria-hidden="true" />
        Loading your data…
      </div>
    );
  }

  if (!error) return null;

  return (
    <div role="alert" className="bg-red-50 border-b border-red-100 text-red-800">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10 text-[14px]">
        <p className="flex items-center gap-2 font-medium">
          <AlertIcon className="w-4 h-4 shrink-0" />
          {error}
        </p>
        {status === 'error' ? (
          <button
            type="button"
            onClick={reload}
            className="shrink-0 h-8 px-3 rounded-lg bg-white border border-red-200 text-[13px] font-medium hover:bg-red-100"
          >
            Retry
          </button>
        ) : (
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss"
            className="shrink-0 w-8 h-8 grid place-items-center rounded-lg hover:bg-red-100"
          >
            <CloseIcon />
          </button>
        )}
      </div>
    </div>
  );
}

export default ApiStatus;
