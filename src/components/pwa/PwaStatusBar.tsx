import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';

export const PwaStatusBar: React.FC = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW({
    onRegisterError(error) {
      console.warn('[BẾP NHÀ] Service worker registration skipped:', error);
    }
  });

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#F5DDAA] bg-[#38251D] px-4 py-3 text-xs text-[#FFF8EF] shadow-xl sm:left-auto"
    >
      <div className="flex items-center gap-2.5">
        <RefreshCw className="h-4 w-4 shrink-0 text-[#F5DDAA]" />
        <span>BẾP NHÀ vừa có phiên bản mới.</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="rounded-full bg-[#F5DDAA] px-3 py-1.5 font-semibold text-[#38251D] hover:bg-[#E99A69]"
        >
          Cập nhật
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          className="rounded-full p-1 text-[#FFF8EF]/70 hover:text-white"
          aria-label="Đóng thông báo cập nhật"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
