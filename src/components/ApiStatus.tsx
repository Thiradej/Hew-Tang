import { useData } from '../store/useData';

// Thin banner under the navbar: loading state and API errors
function ApiStatus() {
  const { status, error, clearError, reload } = useData();

  if (status === 'loading') {
    return (
      <div role="status" className="bg-sky/60 border-b-2 border-ink text-ink text-center text-[13px] font-semibold py-1.5">
        กำลังโหลดข้อมูล…
      </div>
    );
  }

  if (!error) return null;

  return (
    <div role="alert" className="bg-pig border-b-2 border-ink text-ink">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 md:px-12 text-[14px]">
        <p className="font-semibold">{error}</p>
        {status === 'error' ? (
          <button
            onClick={reload}
            className="bg-white border-2 border-ink rounded-full px-3 py-0.5 text-[13px] font-semibold shadow-[2px_2px_0_0_var(--color-ink)]
                       active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            ลองใหม่
          </button>
        ) : (
          <button onClick={clearError} aria-label="ปิดข้อความ" className="text-ink/60 hover:text-ink">
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export default ApiStatus;
