import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  buildTreatmentDetail,
  CANCER_LIST,
  CHEMO_OPTIONS,
  RADIATION_OPTIONS,
  SURGERY_OPTIONS,
  TRANSPLANT_OPTIONS,
} from '../data/cancerData';
import {
  ActiveChemoOption,
  ChemoOption,
  RadiationOption,
  StepOverrideKey,
  SurgeryOption,
  TransplantOption,
  TreatmentDetail,
  TreatmentPhaseState,
} from '../types/calculator';
import { formatExactWon, formatManWon } from '../utils/formatters';

interface Props {
  cancerId: string;
  hasRecurrence: boolean;
  recurrenceYear: number;
  basicCostFirstWon: number;
  basicCostRecurrenceWon: number;
  firstPhase: TreatmentPhaseState;
  recurrencePhase: TreatmentPhaseState;
  onChangeBasicCost: (phase: 'first' | 'recurrence', won: number) => void;
  onChangePhaseOption: (
    phase: 'first' | 'recurrence',
    category: 'surgery' | 'chemo' | 'radiation' | 'transplant',
    optionKey: string
  ) => void;
  onUpdateStepOverride: (
    phase: 'first' | 'recurrence',
    overrideKey: StepOverrideKey,
    patch: Partial<TreatmentDetail>
  ) => void;
  onResetDefault: () => void;
}

interface PhaseBlockProps {
  phase: 'first' | 'recurrence';
  title: string;
  yearLabel: string;
  state: TreatmentPhaseState;
  showTransplant: boolean;
  onChangeOption: (
    category: 'surgery' | 'chemo' | 'radiation' | 'transplant',
    optionKey: string
  ) => void;
  onUpdateOverride: (
    overrideKey: StepOverrideKey,
    patch: Partial<TreatmentDetail>
  ) => void;
}

const CHEMO_ORDER: ActiveChemoOption[] = ['standard', 'targeted', 'immuno'];

const PhaseBlock: React.FC<PhaseBlockProps> = ({
  phase,
  title,
  yearLabel,
  state,
  showTransplant,
  onChangeOption,
  onUpdateOverride,
}) => {
  const [editingStep, setEditingStep] = useState<string | null>(null);

  const steps: TreatmentDetail[] = [];

  const surgeryDetail = buildTreatmentDetail('surgery', state.surgery, state.overrides['surgery']);
  if (surgeryDetail) steps.push(surgeryDetail);

  for (const chemoKey of CHEMO_ORDER) {
    if (state.chemo.includes(chemoKey)) {
      const overrideKey: StepOverrideKey = `chemo-${chemoKey}`;
      const chemoDetail = buildTreatmentDetail('chemo', chemoKey, state.overrides[overrideKey]);
      if (chemoDetail) steps.push(chemoDetail);
    }
  }

  const radiationDetail = buildTreatmentDetail(
    'radiation',
    state.radiation,
    state.overrides['radiation']
  );
  if (radiationDetail) steps.push(radiationDetail);

  const transplantDetail = buildTreatmentDetail(
    'transplant',
    state.transplant,
    state.overrides['transplant']
  );
  if (transplantDetail) steps.push(transplantDetail);

  return (
    <div className="pt-5 border-t border-slate-100 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between mb-3.5">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <span className="text-xs font-medium text-slate-500 tabular-nums">{yearLabel}</span>
      </div>

      {/* Selector rows */}
      <div className="space-y-2.5 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <span className="text-xs font-medium text-slate-500 w-12 shrink-0">수술</span>
          <div className="flex flex-wrap gap-1.5">
            {SURGERY_OPTIONS.map((opt) => {
              const active = state.surgery === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onChangeOption('surgery', opt.key as SurgeryOption)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#18358A] text-white border-[#18358A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:w-12 shrink-0">
            <span className="text-xs font-medium text-slate-500">약물</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {CHEMO_OPTIONS.map((opt) => {
              const active =
                opt.key === 'none'
                  ? state.chemo.length === 0
                  : state.chemo.includes(opt.key as ActiveChemoOption);
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeOption('chemo', opt.key as ChemoOption)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#18358A] text-white border-[#18358A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
            <span className="text-[11px] text-slate-400 ml-1 whitespace-nowrap">중복 선택 가능</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <span className="text-xs font-medium text-slate-500 w-12 shrink-0">방사선</span>
          <div className="flex flex-wrap gap-1.5">
            {RADIATION_OPTIONS.map((opt) => {
              const active = state.radiation === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onChangeOption('radiation', opt.key as RadiationOption)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#18358A] text-white border-[#18358A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {(showTransplant || state.transplant !== 'none') && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
            <span className="text-xs font-medium text-slate-500 w-12 shrink-0">이식</span>
            <div className="flex flex-wrap gap-1.5">
              {TRANSPLANT_OPTIONS.map((opt) => {
                const active = state.transplant === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onChangeOption('transplant', opt.key as TransplantOption)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#18358A] text-white border-[#18358A]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Step cards */}
      {steps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-xs text-slate-500">
          선택된 추가 치료가 없습니다. 위 버튼에서 수술·약물·방사선 과정을 고르세요.
        </div>
      ) : (
        <div className="space-y-2.5">
          {steps.map((step, idx) => {
            const overrideKey = step.id as StepOverrideKey;
            const stepKey = `${phase}-${step.id}`;
            const isEditing = editingStep === stepKey;
            const costDisplay =
              step.includedInBasic || step.cost === 0
                ? ''
                : step.category === 'chemo'
                ? `${formatManWon(step.cost)} /년`
                : formatManWon(step.cost);

            return (
              <div
                key={step.id}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-[#F1F4F9] text-slate-600 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">{step.label}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span
                          className={`font-semibold ${
                            step.includedInBasic
                              ? 'text-emerald-700'
                              : step.isCovered
                              ? 'text-[#18358A]'
                              : 'text-[#B44314]'
                          }`}
                        >
                          {step.includedInBasic
                            ? '기본 진료비에 포함'
                            : step.isCovered
                            ? '급여 (본인 5%)'
                            : '비급여'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {step.setting === 'inpatient'
                            ? `입원 ${step.hospitalDays}일`
                            : `통원 ${step.outpatientVisits}회`}
                        </span>
                        {step.category === 'chemo' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{step.years}년</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end">
                    {costDisplay && (
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {costDisplay}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingStep(isEditing ? null : stepKey)}
                      className={`text-xs font-semibold text-[#18358A] hover:underline cursor-pointer ${
                        costDisplay ? 'mt-1.5' : 'mt-1'
                      }`}
                    >
                      {isEditing ? '닫기' : '바꾸기'}
                    </button>
                  </div>
                </div>

                {/* Inline Step Editor */}
                {isEditing && (
                  <div className="mt-3.5 pt-3.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">
                        {step.category === 'chemo' ? '연간 비용 (만 원)' : '치료 비용 (만 원)'}
                      </label>
                      <div className="flex items-center bg-[#F1F4F9] rounded-lg border border-slate-200 px-2.5 py-1.5">
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={step.includedInBasic ? 0 : Math.round(step.cost / 10_000)}
                          onChange={(e) => {
                            const valMan = Math.max(0, Number(e.target.value) || 0);
                            onUpdateOverride(overrideKey, {
                              cost: valMan * 10_000,
                              includedInBasic: valMan === 0 && step.isCovered,
                            });
                          }}
                          className="w-full bg-transparent text-slate-900 font-semibold tabular-nums focus:outline-none"
                        />
                        <span className="text-slate-500 ml-1.5 shrink-0">만 원</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-medium mb-1">급여 구분</label>
                      <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#F1F4F9] rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateOverride(overrideKey, {
                              isCovered: false,
                              includedInBasic: false,
                            })
                          }
                          className={`py-1.5 rounded-md font-medium cursor-pointer ${
                            !step.isCovered
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          비급여
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateOverride(overrideKey, {
                              isCovered: true,
                              includedInBasic: step.cost === 0,
                            })
                          }
                          className={`py-1.5 rounded-md font-medium cursor-pointer ${
                            step.isCovered
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          급여(5%)
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-medium mb-1">치료 형태</label>
                      <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#F1F4F9] rounded-lg border border-slate-200">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateOverride(overrideKey, {
                              setting: 'inpatient',
                              hospitalDays: step.hospitalDays || 7,
                            })
                          }
                          className={`py-1.5 rounded-md font-medium cursor-pointer ${
                            step.setting === 'inpatient'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          입원
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateOverride(overrideKey, {
                              setting: 'outpatient',
                              outpatientVisits: step.outpatientVisits || 10,
                            })
                          }
                          className={`py-1.5 rounded-md font-medium cursor-pointer ${
                            step.setting === 'outpatient'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          통원
                        </button>
                      </div>
                    </div>

                    {step.setting === 'inpatient' ? (
                      <div>
                        <label className="block text-slate-500 font-medium mb-1">입원 일수</label>
                        <div className="flex items-center bg-[#F1F4F9] rounded-lg border border-slate-200 px-2.5 py-1.5">
                          <input
                            type="number"
                            min={0}
                            max={365}
                            value={step.hospitalDays}
                            onChange={(e) =>
                              onUpdateOverride(overrideKey, {
                                hospitalDays: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full bg-transparent text-slate-900 font-semibold tabular-nums focus:outline-none"
                          />
                          <span className="text-slate-500 ml-1.5 shrink-0">일</span>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-500 font-medium mb-1">
                            연 통원 횟수
                          </label>
                          <div className="flex items-center bg-[#F1F4F9] rounded-lg border border-slate-200 px-2.5 py-1.5">
                            <input
                              type="number"
                              min={1}
                              max={365}
                              value={step.outpatientVisits}
                              onChange={(e) =>
                                onUpdateOverride(overrideKey, {
                                  outpatientVisits: Math.max(1, Number(e.target.value) || 1),
                                })
                              }
                              className="w-full bg-transparent text-slate-900 font-semibold tabular-nums focus:outline-none"
                            />
                            <span className="text-slate-500 ml-1 shrink-0">회</span>
                          </div>
                        </div>
                        {step.category === 'chemo' && (
                          <div>
                            <label className="block text-slate-500 font-medium mb-1">
                              치료 기간
                            </label>
                            <div className="flex items-center bg-[#F1F4F9] rounded-lg border border-slate-200 px-2.5 py-1.5">
                              <input
                                type="number"
                                min={1}
                                max={10}
                                value={step.years}
                                onChange={(e) =>
                                  onUpdateOverride(overrideKey, {
                                    years: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                                  })
                                }
                                className="w-full bg-transparent text-slate-900 font-semibold tabular-nums focus:outline-none"
                              />
                              <span className="text-slate-500 ml-1 shrink-0">년</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SectionTreatmentProcess: React.FC<Props> = ({
  cancerId,
  hasRecurrence,
  recurrenceYear,
  basicCostFirstWon,
  basicCostRecurrenceWon,
  firstPhase,
  recurrencePhase,
  onChangeBasicCost,
  onChangePhaseOption,
  onUpdateStepOverride,
  onResetDefault,
}) => {
  const [showBasicEditor, setShowBasicEditor] = useState(false);
  const cancer = CANCER_LIST.find((c) => c.id === cancerId) ?? CANCER_LIST[0];

  return (
    <section
      id="section-treatment"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 scroll-mt-20"
    >
      <div className="flex items-baseline gap-2.5 mb-2">
        <span className="text-sm font-bold text-[#18358A] tabular-nums">2</span>
        <h2 className="text-base font-bold text-slate-900 tracking-tight">치료 과정</h2>
      </div>
      <p className="text-xs text-slate-600 leading-relaxed mb-4">
        암을 고르면 고액 치료 기준의 과정이 들어갑니다. 버튼으로 과정을 바꾸고, 단계마다
        &apos;바꾸기&apos;로 비용과 횟수를 고칠 수 있습니다.
      </p>

      {/* 기본 진료비 안내 박스 */}
      <div className="rounded-xl bg-[#F1F4F9] border border-slate-200/60 px-4 py-3.5 mb-3">
        <div className="text-sm font-bold text-slate-900 tabular-nums">
          기본 진료비 {formatExactWon(basicCostFirstWon)} /년
        </div>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          건강보험 1인당 급여 진료비(2023년)를 진단한 해와 재발한 해에 넣습니다. 이 중 5%를
          냅니다.
        </p>
      </div>

      {/* 기본 진료비 바꾸기 */}
      <div className="mb-5">
        <button
          type="button"
          onClick={() => setShowBasicEditor((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#18358A] hover:underline cursor-pointer"
        >
          {showBasicEditor ? (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>기본 진료비 바꾸기</span>
        </button>

        {showBasicEditor && (
          <div className="mt-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">
                첫 치료 기본 진료비 (원/년)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={basicCostFirstWon}
                onChange={(e) =>
                  onChangeBasicCost('first', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full bg-white rounded-lg border border-slate-200 px-3 py-2 text-slate-900 font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#18358A]/25"
              />
            </div>
            {hasRecurrence && (
              <div>
                <label className="block text-slate-600 font-medium mb-1">
                  재발 기본 진료비 (원/년)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={basicCostRecurrenceWon}
                  onChange={(e) =>
                    onChangeBasicCost('recurrence', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full bg-white rounded-lg border border-slate-200 px-3 py-2 text-slate-900 font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#18358A]/25"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 첫 치료 & 재발 치료 */}
      <div className="space-y-5">
        <PhaseBlock
          phase="first"
          title="첫 치료"
          yearLabel="1년 차"
          state={firstPhase}
          showTransplant={Boolean(cancer.showTransplant)}
          onChangeOption={(cat, key) => onChangePhaseOption('first', cat, key)}
          onUpdateOverride={(cat, patch) => onUpdateStepOverride('first', cat, patch)}
        />

        {hasRecurrence && (
          <PhaseBlock
            phase="recurrence"
            title="재발 치료"
            yearLabel={`${recurrenceYear}년 차`}
            state={recurrencePhase}
            showTransplant={Boolean(cancer.showTransplant)}
            onChangeOption={(cat, key) => onChangePhaseOption('recurrence', cat, key)}
            onUpdateOverride={(cat, patch) => onUpdateStepOverride('recurrence', cat, patch)}
          />
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onResetDefault}
          className="text-xs font-semibold text-[#18358A] hover:underline cursor-pointer"
        >
          이 암의 기본 과정으로 되돌리기
        </button>
      </div>
    </section>
  );
};
