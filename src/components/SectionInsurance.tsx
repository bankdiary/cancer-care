import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { SILSON_PRESETS } from '../data/cancerData';
import {
  InsuranceFocusTarget,
  InsuranceProfile,
  SilsonGeneration,
  SilsonPolicyOverride,
} from '../types/calculator';
import { formatManInputSummary } from '../utils/formatters';

interface Props {
  insurance: InsuranceProfile;
  focusTarget: InsuranceFocusTarget | null;
  onClearFocusTarget: () => void;
  onUpdate: (patch: Partial<InsuranceProfile>) => void;
  onApplySample: () => void;
  onClearAll: () => void;
}

type AccordionKey = InsuranceFocusTarget['section'];

const SILSON_GENS: { key: SilsonGeneration; label: string }[] = [
  { key: 'none', label: '없음' },
  { key: '1', label: '1세대' },
  { key: '2', label: '2세대' },
  { key: '3', label: '3세대' },
  { key: '4', label: '4세대' },
  { key: '5', label: '5세대' },
];

interface ManInputRowProps {
  label: string;
  helper?: string;
  unit?: string;
  value: number;
  fieldKey: keyof InsuranceProfile;
  highlighted?: boolean;
  inputRef?: (el: HTMLInputElement | null) => void;
  onChange: (val: number) => void;
}

const ManInputRow: React.FC<ManInputRowProps> = ({
  label,
  helper,
  unit = '만 원',
  value,
  highlighted,
  inputRef,
  onChange,
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5 px-3 rounded-xl transition-colors ${
        highlighted ? 'bg-[#18358A]/8 ring-1 ring-[#18358A]/30' : ''
      }`}
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-800">{label}</div>
        {helper && <div className="text-[11px] text-slate-500 mt-0.5">{helper}</div>}
      </div>
      <div className="flex items-center bg-[#F1F4F9] rounded-lg border border-slate-200/80 px-3 py-1.5 w-full sm:w-40 shrink-0 focus-within:ring-2 focus-within:ring-[#18358A]/25 focus-within:border-[#18358A]">
        <input
          ref={inputRef}
          type="number"
          min={0}
          step={10}
          placeholder="0"
          value={value === 0 ? '' : value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-full bg-transparent text-right text-sm font-semibold text-slate-900 tabular-nums focus:outline-none placeholder:text-slate-400"
        />
        <span className="text-xs text-slate-500 ml-2 shrink-0">{unit}</span>
      </div>
    </div>
  );
};

export const SectionInsurance: React.FC<Props> = ({
  insurance,
  focusTarget,
  onClearFocusTarget,
  onUpdate,
  onApplySample,
  onClearAll,
}) => {
  const [openSections, setOpenSections] = useState<Record<AccordionKey, boolean>>({
    silson: true,
    diagnosis: false,
    surgery_chemo: false,
    major_repeat: false,
    integrated: false,
    specific: false,
    caregiving: false,
  });

  const [showSilsonOverride, setShowSilsonOverride] = useState(false);
  const [highlightedField, setHighlightedField] = useState<keyof InsuranceProfile | null>(null);
  const inputRefs = useRef<Partial<Record<keyof InsuranceProfile, HTMLInputElement | null>>>({});

  useEffect(() => {
    if (!focusTarget) return;

    setOpenSections((prev) => ({ ...prev, [focusTarget.section]: true }));

    if (focusTarget.fieldKey) {
      setHighlightedField(focusTarget.fieldKey);
      const timer = setTimeout(() => {
        const el = inputRefs.current[focusTarget.fieldKey!];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus({ preventScroll: true });
        }
        onClearFocusTarget();
      }, 120);

      const clearHighlight = setTimeout(() => setHighlightedField(null), 2600);
      return () => {
        clearTimeout(timer);
        clearTimeout(clearHighlight);
      };
    }
    onClearFocusTarget();
  }, [focusTarget, onClearFocusTarget]);

  const toggleSection = (key: AccordionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeSilsonPreset = SILSON_PRESETS[insurance.silsonGen];
  const effectivePolicy: SilsonPolicyOverride =
    insurance.silsonOverride ?? activeSilsonPreset.policy;

  const updateSilsonOverrideField = (patch: Partial<SilsonPolicyOverride>) => {
    onUpdate({
      silsonOverride: {
        ...effectivePolicy,
        ...patch,
      },
    });
  };

  // Summary helpers for collapsed header right side
  const diagTotal =
    insurance.generalCancerDiagMan +
    insurance.similarCancerDiagMan +
    insurance.highCostCancerDiagMan +
    insurance.recurrenceDiagMan;
  const fixedTotal =
    insurance.cancerSurgeryMan +
    insurance.robotSurgeryMan +
    insurance.chemoDrugMan +
    insurance.targetedChemoMan +
    insurance.immunoChemoMan +
    insurance.radiationMan +
    insurance.imrtRadiationMan +
    insurance.protonHeavyIonMan;
  const majorTotal = insurance.majorTreatmentAnnualMan + insurance.highClassNonCoveredAnnualMan;
  const caregivingDailyTotal = insurance.caregiverDailyMan + insurance.hospitalDailyMan;

  return (
    <section
      id="section-insurance"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 scroll-mt-20"
    >
      <div className="flex items-baseline gap-2.5 mb-2">
        <span className="text-sm font-bold text-[#18358A] tabular-nums">3</span>
        <h2 className="text-base font-bold text-slate-900 tracking-tight">가입한 보험</h2>
      </div>
      <p className="text-xs text-slate-600 leading-relaxed mb-4">
        금액은 증권의 가입금액을 만 원 단위로 넣으세요. 비워 두면 없는 것으로 봅니다.
      </p>

      <div className="space-y-2.5">
        {/* 1. 실손의료비 */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('silson')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">실손의료비</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#18358A]">
                {insurance.silsonGen === 'none' ? '없음' : `${insurance.silsonGen}세대`}
              </span>
              {openSections.silson ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.silson && (
            <div className="px-4 pb-4 pt-1 border-t border-slate-100">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-1 bg-[#F1F4F9] rounded-xl border border-slate-200/70 mb-3">
                {SILSON_GENS.map((g) => {
                  const active = insurance.silsonGen === g.key;
                  return (
                    <button
                      key={g.key}
                      type="button"
                      onClick={() =>
                        onUpdate({
                          silsonGen: g.key,
                          silsonOverride: null,
                        })
                      }
                      className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-900 font-bold shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {activeSilsonPreset.description}
              </p>

              {insurance.silsonGen !== 'none' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowSilsonOverride((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#18358A] hover:underline cursor-pointer"
                  >
                    {showSilsonOverride ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                    <span>증권 보고 조건 바꾸기</span>
                  </button>

                  {showSilsonOverride && (
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          급여 입원 보상률 (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={effectivePolicy.coveredInpatientRate}
                          onChange={(e) =>
                            updateSilsonOverrideField({
                              coveredInpatientRate: Math.min(
                                100,
                                Math.max(0, Number(e.target.value) || 0)
                              ),
                            })
                          }
                          className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 font-semibold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          비급여 입원 보상률 (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={effectivePolicy.nonCoveredInpatientRate}
                          onChange={(e) =>
                            updateSilsonOverrideField({
                              nonCoveredInpatientRate: Math.min(
                                100,
                                Math.max(0, Number(e.target.value) || 0)
                              ),
                            })
                          }
                          className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 font-semibold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          통원 1회 한도 (만 원)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={5}
                          value={effectivePolicy.outpatientVisitCapMan}
                          onChange={(e) =>
                            updateSilsonOverrideField({
                              outpatientVisitCapMan: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 font-semibold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          비급여 입원 자기부담 연 상한 (만 원, 0이면 없음)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={effectivePolicy.nonCoveredInpatientOopCapMan ?? 0}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            updateSilsonOverrideField({
                              nonCoveredInpatientOopCapMan: val === 0 ? null : val,
                            });
                          }}
                          className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 font-semibold tabular-nums"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. 진단비 */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('diagnosis')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">진단비</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium tabular-nums ${
                  diagTotal > 0 ? 'text-[#18358A] font-semibold' : 'text-slate-400'
                }`}
              >
                {diagTotal > 0 ? formatManInputSummary(diagTotal) : '없음'}
              </span>
              {openSections.diagnosis ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.diagnosis && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-100 divide-y divide-slate-100">
              <ManInputRow
                label="일반암 진단비"
                helper="최초 1회 지급 (갑상선암 등 유사암 제외)"
                value={insurance.generalCancerDiagMan}
                fieldKey="generalCancerDiagMan"
                highlighted={highlightedField === 'generalCancerDiagMan'}
                inputRef={(el) => (inputRefs.current.generalCancerDiagMan = el)}
                onChange={(v) => onUpdate({ generalCancerDiagMan: v })}
              />
              <ManInputRow
                label="유사암 진단비"
                helper="갑상선암·제자리암·경계성종양 등"
                value={insurance.similarCancerDiagMan}
                fieldKey="similarCancerDiagMan"
                highlighted={highlightedField === 'similarCancerDiagMan'}
                inputRef={(el) => (inputRefs.current.similarCancerDiagMan = el)}
                onChange={(v) => onUpdate({ similarCancerDiagMan: v })}
              />
              <ManInputRow
                label="고액암 추가 진단비"
                helper="위·폐·간·췌장·혈액암 등 고액암 진단 시 추가"
                value={insurance.highCostCancerDiagMan}
                fieldKey="highCostCancerDiagMan"
                highlighted={highlightedField === 'highCostCancerDiagMan'}
                inputRef={(el) => (inputRefs.current.highCostCancerDiagMan = el)}
                onChange={(v) => onUpdate({ highCostCancerDiagMan: v })}
              />
              <ManInputRow
                label="재진단암(계속받는 암) 진단비"
                helper="재발 또는 전이 시 지급"
                value={insurance.recurrenceDiagMan}
                fieldKey="recurrenceDiagMan"
                highlighted={highlightedField === 'recurrenceDiagMan'}
                inputRef={(el) => (inputRefs.current.recurrenceDiagMan = el)}
                onChange={(v) => onUpdate({ recurrenceDiagMan: v })}
              />
            </div>
          )}
        </div>

        {/* 3. 수술·항암 치료비(정액) */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('surgery_chemo')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">수술·항암 치료비(정액)</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium tabular-nums ${
                  fixedTotal > 0 ? 'text-[#18358A] font-semibold' : 'text-slate-400'
                }`}
              >
                {fixedTotal > 0 ? formatManInputSummary(fixedTotal) : '없음'}
              </span>
              {openSections.surgery_chemo ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.surgery_chemo && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-100 divide-y divide-slate-100">
              <ManInputRow
                label="암수술비"
                helper="일반 수술 및 로봇수술 시 지급"
                value={insurance.cancerSurgeryMan}
                fieldKey="cancerSurgeryMan"
                highlighted={highlightedField === 'cancerSurgeryMan'}
                inputRef={(el) => (inputRefs.current.cancerSurgeryMan = el)}
                onChange={(v) => onUpdate({ cancerSurgeryMan: v })}
              />
              <ManInputRow
                label="로봇수술비 (다빈치 등)"
                helper="로봇수술 선택 시 추가 지급"
                value={insurance.robotSurgeryMan}
                fieldKey="robotSurgeryMan"
                highlighted={highlightedField === 'robotSurgeryMan'}
                inputRef={(el) => (inputRefs.current.robotSurgeryMan = el)}
                onChange={(v) => onUpdate({ robotSurgeryMan: v })}
              />
              <ManInputRow
                label="항암약물치료비"
                helper="일반·표적·면역 항암약물 치료 시 지급"
                value={insurance.chemoDrugMan}
                fieldKey="chemoDrugMan"
                highlighted={highlightedField === 'chemoDrugMan'}
                inputRef={(el) => (inputRefs.current.chemoDrugMan = el)}
                onChange={(v) => onUpdate({ chemoDrugMan: v })}
              />
              <ManInputRow
                label="표적항암약물허가치료비"
                helper="표적항암 선택 시 지급"
                value={insurance.targetedChemoMan}
                fieldKey="targetedChemoMan"
                highlighted={highlightedField === 'targetedChemoMan'}
                inputRef={(el) => (inputRefs.current.targetedChemoMan = el)}
                onChange={(v) => onUpdate({ targetedChemoMan: v })}
              />
              <ManInputRow
                label="면역항암치료비"
                helper="면역항암 선택 시 지급"
                value={insurance.immunoChemoMan}
                fieldKey="immunoChemoMan"
                highlighted={highlightedField === 'immunoChemoMan'}
                inputRef={(el) => (inputRefs.current.immunoChemoMan = el)}
                onChange={(v) => onUpdate({ immunoChemoMan: v })}
              />
              <ManInputRow
                label="항암방사선치료비"
                helper="방사선 치료 시 지급"
                value={insurance.radiationMan}
                fieldKey="radiationMan"
                highlighted={highlightedField === 'radiationMan'}
                inputRef={(el) => (inputRefs.current.radiationMan = el)}
                onChange={(v) => onUpdate({ radiationMan: v })}
              />
              <ManInputRow
                label="세기조절방사선치료비(IMRT)"
                helper="세기조절 방사선 선택 시 추가 지급"
                value={insurance.imrtRadiationMan}
                fieldKey="imrtRadiationMan"
                highlighted={highlightedField === 'imrtRadiationMan'}
                inputRef={(el) => (inputRefs.current.imrtRadiationMan = el)}
                onChange={(v) => onUpdate({ imrtRadiationMan: v })}
              />
              <ManInputRow
                label="양성자·중입자 방사선치료비"
                helper="양성자·중입자 치료 선택 시 지급"
                value={insurance.protonHeavyIonMan}
                fieldKey="protonHeavyIonMan"
                highlighted={highlightedField === 'protonHeavyIonMan'}
                inputRef={(el) => (inputRefs.current.protonHeavyIonMan = el)}
                onChange={(v) => onUpdate({ protonHeavyIonMan: v })}
              />
            </div>
          )}
        </div>

        {/* 4. 10년 반복 치료비 */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('major_repeat')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">10년 반복 치료비</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium tabular-nums ${
                  majorTotal > 0 ? 'text-[#18358A] font-semibold' : 'text-slate-400'
                }`}
              >
                {majorTotal > 0 ? `연 ${formatManInputSummary(majorTotal)}` : '없음'}
              </span>
              {openSections.major_repeat ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.major_repeat && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-100 divide-y divide-slate-100">
              <ManInputRow
                label="암주요치료비 (연 1회, 최대 10년)"
                helper="수술·항암·방사선 주요 치료를 받은 해마다 지급"
                unit="만 원/년"
                value={insurance.majorTreatmentAnnualMan}
                fieldKey="majorTreatmentAnnualMan"
                highlighted={highlightedField === 'majorTreatmentAnnualMan'}
                inputRef={(el) => (inputRefs.current.majorTreatmentAnnualMan = el)}
                onChange={(v) => onUpdate({ majorTreatmentAnnualMan: v })}
              />
              <ManInputRow
                label="하이클래스·비급여 암주요치료비"
                helper="비급여 로봇수술·표적·면역·양성자·중입자 치료 시 매년 지급"
                unit="만 원/년"
                value={insurance.highClassNonCoveredAnnualMan}
                fieldKey="highClassNonCoveredAnnualMan"
                highlighted={highlightedField === 'highClassNonCoveredAnnualMan'}
                inputRef={(el) => (inputRefs.current.highClassNonCoveredAnnualMan = el)}
                onChange={(v) => onUpdate({ highClassNonCoveredAnnualMan: v })}
              />
            </div>
          )}
        </div>

        {/* 5. 통합 암치료비(항목별) */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('integrated')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">통합 암치료비(항목별)</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium tabular-nums ${
                  insurance.integratedPerItemMan > 0
                    ? 'text-[#18358A] font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {insurance.integratedPerItemMan > 0
                  ? `항목당 ${formatManInputSummary(insurance.integratedPerItemMan)}`
                  : '없음'}
              </span>
              {openSections.integrated ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.integrated && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-100">
              <ManInputRow
                label="항목별 암치료비 가입금액"
                helper="수술·항암·방사선·이식 등 받은 항목마다 각각 지급"
                unit="만 원/항목"
                value={insurance.integratedPerItemMan}
                fieldKey="integratedPerItemMan"
                highlighted={highlightedField === 'integratedPerItemMan'}
                inputRef={(el) => (inputRefs.current.integratedPerItemMan = el)}
                onChange={(v) => onUpdate({ integratedPerItemMan: v })}
              />
            </div>
          )}
        </div>

        {/* 6. 특정 치료비(정액) */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('specific')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">특정 치료비(정액)</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium tabular-nums ${
                  insurance.specificTreatmentMan > 0
                    ? 'text-[#18358A] font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {insurance.specificTreatmentMan > 0
                  ? formatManInputSummary(insurance.specificTreatmentMan)
                  : '없음'}
              </span>
              {openSections.specific ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.specific && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-100">
              <ManInputRow
                label="특정 고액치료비 (중입자·양성자·조혈모세포이식)"
                helper="해당 고액 치료 시행 시 정액 지급"
                value={insurance.specificTreatmentMan}
                fieldKey="specificTreatmentMan"
                highlighted={highlightedField === 'specificTreatmentMan'}
                inputRef={(el) => (inputRefs.current.specificTreatmentMan = el)}
                onChange={(v) => onUpdate({ specificTreatmentMan: v })}
              />
            </div>
          )}
        </div>

        {/* 7. 간병 */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('caregiving')}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-slate-900">간병</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-medium tabular-nums ${
                  caregivingDailyTotal > 0 ? 'text-[#18358A] font-semibold' : 'text-slate-400'
                }`}
              >
                {caregivingDailyTotal > 0
                  ? `1일 ${formatManInputSummary(caregivingDailyTotal)}`
                  : '없음'}
              </span>
              {openSections.caregiving ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </button>

          {openSections.caregiving && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-100 divide-y divide-slate-100">
              <ManInputRow
                label="간병인 사용일당"
                helper="입원 일수만큼 매일 지급"
                unit="만 원/일"
                value={insurance.caregiverDailyMan}
                fieldKey="caregiverDailyMan"
                highlighted={highlightedField === 'caregiverDailyMan'}
                inputRef={(el) => (inputRefs.current.caregiverDailyMan = el)}
                onChange={(v) => onUpdate({ caregiverDailyMan: v })}
              />
              <ManInputRow
                label="암 입원일당"
                helper="암 직접치료 입원 1일당 지급"
                unit="만 원/일"
                value={insurance.hospitalDailyMan}
                fieldKey="hospitalDailyMan"
                highlighted={highlightedField === 'hospitalDailyMan'}
                inputRef={(el) => (inputRefs.current.hospitalDailyMan = el)}
                onChange={(v) => onUpdate({ hospitalDailyMan: v })}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom utility actions */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onApplySample}
          className="px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          예시 보험 넣기
        </button>
        <button
          type="button"
          onClick={onClearAll}
          className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
        >
          보험 모두 지우기
        </button>
      </div>
    </section>
  );
};
