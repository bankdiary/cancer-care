import React from 'react';
import { ChevronDown } from 'lucide-react';
import { CANCER_LIST, CAREGIVING_OPTIONS, INCOME_BRACKETS } from '../data/cancerData';
import { CancerId, CaregivingType, CustomerSituation } from '../types/calculator';
import { formatManWon } from '../utils/formatters';

interface Props {
  situation: CustomerSituation;
  onChangeCancer: (cancerId: CancerId) => void;
  onUpdate: (patch: Partial<CustomerSituation>) => void;
}

export const SectionCustomerSituation: React.FC<Props> = ({
  situation,
  onChangeCancer,
  onUpdate,
}) => {
  const selectedBracket =
    INCOME_BRACKETS.find((b) => b.id === situation.incomeBracketId) ?? INCOME_BRACKETS[3];

  return (
    <section
      id="section-situation"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 scroll-mt-20"
    >
      <div className="flex items-baseline gap-2.5 mb-5">
        <span className="text-sm font-bold text-[#18358A] tabular-nums">1</span>
        <h2 className="text-base font-bold text-slate-900 tracking-tight">고객 상황</h2>
      </div>

      {/* 암 종류 */}
      <div className="mb-5">
        <label className="block text-xs font-medium text-slate-600 mb-2">암 종류</label>
        <div className="flex flex-wrap gap-2">
          {CANCER_LIST.map((cancer) => {
            const active = situation.cancerId === cancer.id;
            return (
              <button
                key={cancer.id}
                type="button"
                onClick={() => onChangeCancer(cancer.id)}
                className={`px-3.5 py-2 text-[13px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18358A] ${
                  active
                    ? 'bg-[#18358A] text-white border-[#18358A]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {cancer.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 재발 & 재발 시점 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">재발</label>
          <div className="grid grid-cols-2 p-1 bg-[#F1F4F9] rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => onUpdate({ hasRecurrence: true })}
              className={`py-2 text-sm font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                situation.hasRecurrence
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              가정함
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ hasRecurrence: false })}
              className={`py-2 text-sm font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                !situation.hasRecurrence
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              안 함
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="recurrence-year"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            재발 시점
          </label>
          <div className="relative">
            <select
              id="recurrence-year"
              disabled={!situation.hasRecurrence}
              value={situation.recurrenceYear}
              onChange={(e) => onUpdate({ recurrenceYear: Number(e.target.value) })}
              className="w-full appearance-none bg-[#F1F4F9] disabled:opacity-45 disabled:cursor-not-allowed text-slate-900 font-semibold text-sm rounded-xl border border-slate-200/70 px-3.5 py-2.5 pr-9 focus:outline-none focus:ring-2 focus:ring-[#18358A]/25 focus:border-[#18358A] transition-colors"
            >
              {[2, 3, 4, 5, 6, 7, 8, 9].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}년 차
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* 건강보험료 기준 소득 구간 */}
      <div className="mb-5">
        <label
          htmlFor="income-bracket"
          className="block text-xs font-medium text-slate-600 mb-1.5"
        >
          건강보험료 기준 소득 구간
        </label>
        <div className="relative">
          <select
            id="income-bracket"
            value={situation.incomeBracketId}
            onChange={(e) => onUpdate({ incomeBracketId: e.target.value })}
            className="w-full appearance-none bg-[#F1F4F9] text-slate-900 font-semibold text-sm rounded-xl border border-slate-200/70 px-3.5 py-2.5 pr-9 focus:outline-none focus:ring-2 focus:ring-[#18358A]/25 focus:border-[#18358A] transition-colors"
          >
            {INCOME_BRACKETS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed tabular-nums">
          건강보험 급여 본인부담은 1년에 {formatManWon(selectedBracket.annualCapWon)}까지만
          냅니다(본인부담상한제 2026년).
        </p>
      </div>

      {/* 입원할 때 간병 */}
      <div className="mb-5">
        <label
          htmlFor="caregiving-type"
          className="block text-xs font-medium text-slate-600 mb-1.5"
        >
          입원할 때 간병
        </label>
        <div className="relative">
          <select
            id="caregiving-type"
            value={situation.caregivingType}
            onChange={(e) => onUpdate({ caregivingType: e.target.value as CaregivingType })}
            className="w-full appearance-none bg-[#F1F4F9] text-slate-900 font-semibold text-sm rounded-xl border border-slate-200/70 px-3.5 py-2.5 pr-9 focus:outline-none focus:ring-2 focus:ring-[#18358A]/25 focus:border-[#18358A] transition-colors"
          >
            {CAREGIVING_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* 한 달 생활비(소득) */}
      <div className="mb-4">
        <label
          htmlFor="monthly-living"
          className="block text-xs font-medium text-slate-600 mb-1.5"
        >
          한 달 생활비(소득)
        </label>
        <div className="flex items-center bg-[#F1F4F9] rounded-xl border border-slate-200/70 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#18358A]/25 focus-within:border-[#18358A] transition-colors">
          <input
            id="monthly-living"
            type="number"
            min={0}
            step={10}
            value={situation.monthlyLivingCostMan}
            onChange={(e) =>
              onUpdate({ monthlyLivingCostMan: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-full bg-transparent text-slate-900 font-semibold text-sm tabular-nums focus:outline-none"
          />
          <span className="text-xs font-medium text-slate-500 shrink-0 ml-2">만 원</span>
        </div>
      </div>

      {/* 일 못 하는 기간 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="unable-first"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            일 못 하는 기간(첫 치료)
          </label>
          <div className="flex items-center bg-[#F1F4F9] rounded-xl border border-slate-200/70 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#18358A]/25 focus-within:border-[#18358A] transition-colors">
            <input
              id="unable-first"
              type="number"
              min={0}
              max={120}
              value={situation.unableMonthsFirst}
              onChange={(e) =>
                onUpdate({ unableMonthsFirst: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full bg-transparent text-slate-900 font-semibold text-sm tabular-nums focus:outline-none"
            />
            <span className="text-xs font-medium text-slate-500 shrink-0 ml-2">개월</span>
          </div>
        </div>

        <div>
          <label
            htmlFor="unable-recurrence"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            일 못 하는 기간(재발)
          </label>
          <div
            className={`flex items-center bg-[#F1F4F9] rounded-xl border border-slate-200/70 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#18358A]/25 focus-within:border-[#18358A] transition-colors ${
              !situation.hasRecurrence ? 'opacity-45' : ''
            }`}
          >
            <input
              id="unable-recurrence"
              type="number"
              min={0}
              max={120}
              disabled={!situation.hasRecurrence}
              value={situation.hasRecurrence ? situation.unableMonthsRecurrence : 0}
              onChange={(e) =>
                onUpdate({ unableMonthsRecurrence: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full bg-transparent text-slate-900 font-semibold text-sm tabular-nums focus:outline-none disabled:cursor-not-allowed"
            />
            <span className="text-xs font-medium text-slate-500 shrink-0 ml-2">개월</span>
          </div>
        </div>
      </div>
    </section>
  );
};
