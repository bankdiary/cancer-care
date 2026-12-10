import { useCallback, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AppDownloadBanner } from './components/AppDownloadBanner';
import { SectionCustomerSituation } from './components/SectionCustomerSituation';
import { SectionInsurance } from './components/SectionInsurance';
import { SectionResults } from './components/SectionResults';
import { SectionTreatmentProcess } from './components/SectionTreatmentProcess';
import {
  CANCER_LIST,
  CLEAR_ALL_INSURANCE,
  EMPTY_INSURANCE,
  SAMPLE_INSURANCE,
} from './data/cancerData';
import {
  ActiveChemoOption,
  CancerId,
  CustomerSituation,
  InsuranceFocusTarget,
  InsuranceProfile,
  StepOverrideKey,
  TreatmentDetail,
  TreatmentPhaseState,
} from './types/calculator';
import { buildKakaoSummaryText, calculatePlan } from './utils/calculatePlan';
import { formatManWon } from './utils/formatters';

function getInitialPhase(
  cancerId: CancerId,
  phase: 'first' | 'recurrence'
): TreatmentPhaseState {
  const cancer = CANCER_LIST.find((c) => c.id === cancerId) ?? CANCER_LIST[0];
  const preset = phase === 'first' ? cancer.defaultFirst : cancer.defaultRecurrence;
  return {
    surgery: preset.surgery,
    chemo: [...preset.chemo],
    radiation: preset.radiation,
    transplant: preset.transplant,
    overrides: {},
  };
}

export default function App() {
  const initialCancer = CANCER_LIST[0]; // 위암

  const [situation, setSituation] = useState<CustomerSituation>({
    cancerId: initialCancer.id,
    hasRecurrence: true,
    recurrenceYear: 3,
    incomeBracketId: '6_7',
    caregivingType: 'hire_15',
    monthlyLivingCostMan: 300,
    unableMonthsFirst: 12,
    unableMonthsRecurrence: 6,
  });

  const [basicCostFirstWon, setBasicCostFirstWon] = useState<number>(
    initialCancer.annualBasicCost
  );
  const [basicCostRecurrenceWon, setBasicCostRecurrenceWon] = useState<number>(
    initialCancer.annualBasicCost
  );

  const [firstPhase, setFirstPhase] = useState<TreatmentPhaseState>(() =>
    getInitialPhase(initialCancer.id, 'first')
  );
  const [recurrencePhase, setRecurrencePhase] = useState<TreatmentPhaseState>(() =>
    getInitialPhase(initialCancer.id, 'recurrence')
  );

  const [insurance, setInsurance] = useState<InsuranceProfile>(EMPTY_INSURANCE);
  const [focusTarget, setFocusTarget] = useState<InsuranceFocusTarget | null>(null);
  const [headerCopied, setHeaderCopied] = useState(false);

  const handleChangeCancer = useCallback((cancerId: CancerId) => {
    const cancer = CANCER_LIST.find((c) => c.id === cancerId) ?? CANCER_LIST[0];
    setSituation((prev) => ({ ...prev, cancerId }));
    setBasicCostFirstWon(cancer.annualBasicCost);
    setBasicCostRecurrenceWon(cancer.annualBasicCost);
    setFirstPhase(getInitialPhase(cancerId, 'first'));
    setRecurrencePhase(getInitialPhase(cancerId, 'recurrence'));
  }, []);

  const handleUpdateSituation = useCallback((patch: Partial<CustomerSituation>) => {
    setSituation((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeBasicCost = useCallback((phase: 'first' | 'recurrence', won: number) => {
    if (phase === 'first') {
      setBasicCostFirstWon(won);
    } else {
      setBasicCostRecurrenceWon(won);
    }
  }, []);

  const handleChangePhaseOption = useCallback(
    (
      phase: 'first' | 'recurrence',
      category: 'surgery' | 'chemo' | 'radiation' | 'transplant',
      optionKey: string
    ) => {
      const updater = (prev: TreatmentPhaseState): TreatmentPhaseState => {
        const nextOverrides = { ...prev.overrides };

        if (category === 'chemo') {
          if (optionKey === 'none') {
            delete nextOverrides['chemo-standard'];
            delete nextOverrides['chemo-targeted'];
            delete nextOverrides['chemo-immuno'];
            return {
              ...prev,
              chemo: [],
              overrides: nextOverrides,
            };
          }

          const activeKey = optionKey as ActiveChemoOption;
          const exists = prev.chemo.includes(activeKey);
          const order: ActiveChemoOption[] = ['standard', 'targeted', 'immuno'];
          const nextChemo = exists
            ? prev.chemo.filter((k) => k !== activeKey)
            : order.filter((k) => k === activeKey || prev.chemo.includes(k));

          if (exists) {
            delete nextOverrides[`chemo-${activeKey}`];
          }

          return {
            ...prev,
            chemo: nextChemo,
            overrides: nextOverrides,
          };
        }

        delete nextOverrides[category];
        return {
          ...prev,
          [category]: optionKey,
          overrides: nextOverrides,
        };
      };

      if (phase === 'first') {
        setFirstPhase(updater);
      } else {
        setRecurrencePhase(updater);
      }
    },
    []
  );

  const handleUpdateStepOverride = useCallback(
    (
      phase: 'first' | 'recurrence',
      overrideKey: StepOverrideKey,
      patch: Partial<TreatmentDetail>
    ) => {
      const updater = (prev: TreatmentPhaseState): TreatmentPhaseState => ({
        ...prev,
        overrides: {
          ...prev.overrides,
          [overrideKey]: {
            ...prev.overrides[overrideKey],
            ...patch,
          },
        },
      });

      if (phase === 'first') {
        setFirstPhase(updater);
      } else {
        setRecurrencePhase(updater);
      }
    },
    []
  );

  const handleResetDefaultProcess = useCallback(() => {
    const cancer = CANCER_LIST.find((c) => c.id === situation.cancerId) ?? CANCER_LIST[0];
    setBasicCostFirstWon(cancer.annualBasicCost);
    setBasicCostRecurrenceWon(cancer.annualBasicCost);
    setFirstPhase(getInitialPhase(cancer.id, 'first'));
    setRecurrencePhase(getInitialPhase(cancer.id, 'recurrence'));
  }, [situation.cancerId]);

  const handleUpdateInsurance = useCallback((patch: Partial<InsuranceProfile>) => {
    setInsurance((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleJumpToInsurance = useCallback((target: InsuranceFocusTarget) => {
    setFocusTarget(target);
  }, []);

  const handleClearFocusTarget = useCallback(() => {
    setFocusTarget(null);
  }, []);

  const result = useMemo(
    () =>
      calculatePlan({
        situation,
        basicCostFirstWon,
        basicCostRecurrenceWon,
        firstPhase,
        recurrencePhase,
        insurance,
      }),
    [
      situation,
      basicCostFirstWon,
      basicCostRecurrenceWon,
      firstPhase,
      recurrencePhase,
      insurance,
    ]
  );

  const handleHeaderCopy = async () => {
    const text = buildKakaoSummaryText(result, insurance.silsonGen);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setHeaderCopied(true);
    setTimeout(() => setHeaderCopied(false), 2000);
  };

  const scrollToResults = () => {
    const el = document.getElementById('section-results');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isDeficit = result.netShortfall > 0;

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900">
      {/* Top Navigation Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            암 치료비 계산기
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            <a
              href="#section-situation"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              고객 상황
            </a>
            <a
              href="#section-treatment"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              치료 과정
            </a>
            <a
              href="#section-insurance"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              가입 보험
            </a>
            <a
              href="#section-results"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              10년 결과
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderCopy}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                headerCopied
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#18358A] hover:bg-[#132B70] text-white'
              }`}
            >
              {headerCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>요약 복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-14"
      >
        <AppDownloadBanner />

        {/* Intro Title Block */}
        <div className="mb-6 max-w-2xl">
          <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight text-balance">
            암 치료비 계산기
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            고액 치료와 재발을 가정해 10년 동안 드는 돈과 가입한 보험으로 받을 돈을 비교합니다.
            숫자는 건강보험 통계와 보도된 병원 비용 기준이며, 실제는 병원과 약관에 따라 다릅니다.
          </p>
        </div>

        {/* 2-Column Desktop / Stacked Mobile Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Inputs (Sections 1, 2, 3) */}
          <div className="lg:col-span-7 space-y-5">
            <SectionCustomerSituation
              situation={situation}
              onChangeCancer={handleChangeCancer}
              onUpdate={handleUpdateSituation}
            />

            <SectionTreatmentProcess
              cancerId={situation.cancerId}
              hasRecurrence={situation.hasRecurrence}
              recurrenceYear={situation.recurrenceYear}
              basicCostFirstWon={basicCostFirstWon}
              basicCostRecurrenceWon={basicCostRecurrenceWon}
              firstPhase={firstPhase}
              recurrencePhase={recurrencePhase}
              onChangeBasicCost={handleChangeBasicCost}
              onChangePhaseOption={handleChangePhaseOption}
              onUpdateStepOverride={handleUpdateStepOverride}
              onResetDefault={handleResetDefaultProcess}
            />

            <SectionInsurance
              insurance={insurance}
              focusTarget={focusTarget}
              onClearFocusTarget={handleClearFocusTarget}
              onUpdate={handleUpdateInsurance}
              onApplySample={() => setInsurance(SAMPLE_INSURANCE)}
              onClearAll={() => setInsurance(CLEAR_ALL_INSURANCE)}
            />
          </div>

          {/* Right Column: Live Results (Section 4) */}
          <div className="lg:col-span-5">
            <SectionResults
              result={result}
              silsonGen={insurance.silsonGen}
              onJumpToInsurance={handleJumpToInsurance}
            />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Summary Bar (<= 15% mobile viewport height) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 py-2.5">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0 tabular-nums">
            <div className="text-[11px] text-slate-600 truncate">
              {result.cancerName} · 들 돈 {formatManWon(result.totalNeeded)} · 보험금{' '}
              {formatManWon(result.totalInsurancePaid)}
            </div>
            <div
              className={`text-sm font-bold mt-0.5 ${
                isDeficit ? 'text-[#B44314]' : 'text-emerald-700'
              }`}
            >
              {isDeficit
                ? `부족 ${formatManWon(result.netShortfall)}`
                : `여유 ${formatManWon(Math.abs(result.netShortfall))}`}
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToResults}
            className="px-4 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shrink-0 whitespace-nowrap cursor-pointer"
          >
            결과 보기
          </button>
        </div>
      </div>
    </div>
  );
}
