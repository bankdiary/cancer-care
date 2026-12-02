import React, { useState } from 'react';

const GOOGLE_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.appg.bankdiary.expert';
const APPLE_APPSTORE_URL =
  'https://apps.apple.com/kr/app/%EB%B1%85%ED%81%AC%EB%8B%A4%EC%9D%B4%EC%96%B4%EB%A6%AC-%EB%B3%B4%ED%97%98-%EC%A0%84%EB%AC%B8%EA%B0%80%EC%9A%A9/id1543640453';

export const AppDownloadBanner: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      aria-label="뱅크다이어리 전문가앱 다운로드"
      className="mb-5 bg-white rounded-2xl border border-slate-200/90 px-4 py-3.5 sm:px-5 sm:py-4"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand + Mobile Right Label */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {!imgFailed ? (
              <img
                src="/assets/aistudio/___18_4x-100_02d3bfcf.jpg"
                alt="뱅크다이어리"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-5 sm:h-6 w-auto object-contain shrink-0"
              />
            ) : (
              <span className="text-base font-bold text-[#1565C0] tracking-tight shrink-0">
                뱅크다이어리
              </span>
            )}
            <span className="text-base sm:text-[17px] font-medium text-slate-900 tracking-tight whitespace-nowrap">
              전문가앱
            </span>
          </div>

          <span className="md:hidden text-xs font-medium text-[#1D4ED8] whitespace-nowrap shrink-0">
            앱 다운로드
          </span>
        </div>

        {/* Store Buttons */}
        <div className="flex items-center gap-2.5 md:gap-3">
          <span className="hidden md:inline-block text-xs font-medium text-[#1D4ED8] whitespace-nowrap mr-1">
            앱 다운로드
          </span>

          <a
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 md:flex-none md:min-w-[148px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors text-[13px] font-semibold text-slate-800 whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.226-.982.61-1.335z"
              />
              <path
                fill="#34A853"
                d="M17.243 8.55L13.793 12l-10.183-10.186c.38-.342.93-.43 1.462-.125l12.17 6.861z"
              />
              <path
                fill="#FBBC05"
                d="M21.14 10.747c1.146.647 1.146 1.859 0 2.506l-3.897 2.197L13.793 12l3.45-3.45 3.897 2.197z"
              />
              <path
                fill="#EA4335"
                d="M13.793 12l3.45 3.45-12.17 6.861c-.533.305-1.083.217-1.463-.125L13.793 12z"
              />
            </svg>
            <span>구글플레이</span>
          </a>

          <a
            href={APPLE_APPSTORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 md:flex-none md:min-w-[148px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors text-[13px] font-semibold text-slate-800 whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              <rect width="24" height="24" rx="5.5" fill="#0D96F6" />
              <path
                fill="#FFFFFF"
                d="M11.15 5.6a.95.95 0 0 1 1.7 0l4.38 7.58h1.52a.85.85 0 1 1 0 1.7h-.54l.83 1.44a.85.85 0 0 1-1.47.85l-1.32-2.29H7.75l-1.32 2.29a.85.85 0 0 1-1.47-.85l.83-1.44h-.54a.85.85 0 1 1 0-1.7h1.52l4.38-7.58zm.85 2.08-3.17 5.5h6.34l-3.17-5.5z"
              />
            </svg>
            <span>애플스토어</span>
          </a>
        </div>
      </div>
    </section>
  );
};
