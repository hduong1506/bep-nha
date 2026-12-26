import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[BẾP NHÀ] UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF8EF] px-4 text-center text-[#38251D]">
          <img src="/brand/logo-mark.png" alt="BẾP NHÀ" className="h-14 w-14 rounded-2xl object-cover" />
          <h1 className="mt-4 font-display text-2xl font-bold">Đã có sự cố hiển thị tạm thời</h1>
          <p className="mt-2 max-w-sm text-sm text-[#6E5549]">
            Vui lòng tải lại trang để tiếp tục đặt món tại BẾP NHÀ.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#38251D] px-6 py-3 text-sm font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Tải lại trang</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
