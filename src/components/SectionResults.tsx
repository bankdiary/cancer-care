import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  CalculationResult,
  InsuranceFocusTarget,
  SilsonGeneration,
} from '../types/calculator';
import { buildKakaoSummaryText } from '../utils/calculatePlan';
import { formatExactWon, formatManWon } from '../utils/formatters';

interface Props {
  result: CalculationResult;
  silsonGen: SilsonGeneration;
  onJumpToInsurance: (target: InsuranceFocusTarget) => void;
}

export const SectionResults: React.FC<Props> = ({
  result,
  silsonGen,
  onJumpToInsurance,
}) => {
  const [copied, setCopied] = useState(false);

  const isDeficit = result.netShortfall > 0;
  const isSurplus = result.netShortfall < 0;
  const silsonLabel = silsonGen === 'none' ? '실손 없음' : `${silsonGen}세대 실손`;

  const firstReceipts = result.receipts.filter((r) => r.phase === 'first');
  const recurrenceReceipts = result.receipts.filter((r) => r.phase === 'recurrence');

  const handleCopySummary = async () => {
    const text = buildKakaoSummaryText(result, silsonGen);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback textarea copy if clipboard API is restricted in iframe
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div id="section-results" className="space-y-4 scroll-mt-20">
      {/* Headline Result Banner */}
      <section
        className={`rounded-2xl border p-5 sm:p-6 ${
          isDeficit
            ? 'bg-[#FDF3EE] border-[#F2D5C8]'
            : 'bg-[#EFF8F3] border-[#CBEAD9]'
        }`}
      >
        <div className="flex items-baseline gap-2 text-xs font-semibold text-slate-600 mb-2">
          <span className="text-[#18358A] font-bold">4</span>
          <span>결과 · 10년</span>
        </div>

        <h2 className="text-xl sm:text-[22px] font-bold text-slate-900 leading-snug tracking-tight text-balance tabular-nums">
          {result.hasRecurrence ? (
            <>
              {result.cancerName}이 {result.recurrenceYear}년 차에 재발하면 10년 동안
              <br />
              {isDeficit ? (
                <span className="text-[#B44314]">
                  약 {formatManWon(result.netShortfall)}이 부족합니다.
                </span>
              ) : isSurplus ? (
                <span className="text-emerald-700">
                  약 {formatManWon(Math.abs(result.netShortfall))}의 여유가 있습니다.
                </span>
              ) : (
                <span className="text-emerald-700">예상 지출과 보험금이 같습니다.</span>
              )}
            </>
          ) : (
            <>
              {result.cancerName} 진단 후 10년 동안(재발 없음)
              <br />
              {isDeficit ? (
                <span className="text-[#B44314]">
                  약 {formatManWon(result.netShortfall)}이 부족합니다.
                </span>
              ) : isSurplus ? (
                <span className="text-emerald-700">
                  약 {formatManWon(Math.abs(result.netShortfall))}의 여유가 있습니다.
                </span>
              ) : (
                <span className="text-emerald-700">예상 지출과 보험금이 같습니다.</span>
              )}
            </>
          )}
        </h2>

        <p className="mt-3 text-xs sm:text-[13px] text-slate-700 leading-relaxed tabular-nums">
          들 돈 <strong className="font-bold text-slate-900">{formatManWon(result.totalNeeded)}</strong>{' '}
          가운데 보험금으로{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalInsurancePaid)}
          </strong>
          을 받습니다. 생활비를 빼고 치료비와 간병비만 보면{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalPatientMedicalAndCare)}
          </strong>{' '}
          중{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalInsurancePaid)}
          </strong>
          을 보험으로 냅니다.
        </p>
      </section>

      {/* 10년 정산서 */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-3">10년 정산서</h3>
        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-4 tabular-nums">
          병원비 총액{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalHospitalBill)}
          </strong>{' '}
          중 건강보험이{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalNhisPaid)}
          </strong>
          을 내고,{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalPatientHospitalShare)}
          </strong>
          은 환자가 냅니다. 이 가운데 비급여가{' '}
          <strong className="font-bold text-slate-900">
            {formatManWon(result.totalNonCoveredHospitalShare)}
          </strong>
          입니다.
        </p>

        <div className="space-y-2.5 text-sm border-b border-slate-200 pb-3.5 tabular-nums">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-700">병원비·간병비 중 내 몫</span>
            <span className="font-semibold text-slate-900">
              {formatManWon(result.totalPatientMedicalAndCare)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-700">
              {silsonGen === 'none' ? '실손이 돌려주는 돈' : `${silsonGen}세대 실손이 돌려주는 돈`}
            </span>
            <span className="font-semibold text-emerald-700">
              {result.totalSilsonPaid > 0 ? `- ${formatManWon(result.totalSilsonPaid)}` : '- 0원'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-700">
              일 못 하는 {result.unableTotalMonths}개월 생활비
            </span>
            <span className="font-semibold text-slate-900">
              + {formatManWon(result.totalLivingCost)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-700">목돈 보험(진단비 등)</span>
            <span className="font-semibold text-emerald-700">
              {result.totalLumpSumInsurance > 0
                ? `- ${formatManWon(result.totalLumpSumInsurance)}`
                : '- 0원'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3.5 tabular-nums">
          <span className="text-sm font-bold text-slate-900">
            {isDeficit ? '모자란 돈' : isSurplus ? '남는 돈' : '정산 합계'}
          </span>
          <span
            className={`text-lg font-bold ${
              isDeficit ? 'text-[#B44314]' : 'text-emerald-700'
            }`}
          >
            {formatManWon(Math.abs(result.netShortfall))}
          </span>
        </div>

        <p className="mt-2.5 text-[11px] text-slate-400">
          만 원 단위로 반올림해서, 줄마다 더하면 1만 원 정도 다를 수 있습니다.
        </p>
      </section>

      {/* 치료별 영수증 */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-3">치료별 영수증</h3>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 mb-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 inline-block" aria-hidden="true" />
            건강보험이 냄
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#18358A] inline-block" aria-hidden="true" />
            실손이 돌려줌
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#B44314] inline-block" aria-hidden="true" />
            내 돈
          </span>
        </div>

        <div className="space-y-5">
          {/* 1년 차 */}
          <div>
            <div className="bg-[#F1F4F9] rounded-lg px-3.5 py-2 text-xs font-bold text-slate-800 mb-3">
              1년 차 · 진단과 첫 치료
            </div>
            <div className="divide-y divide-slate-100">
              {firstReceipts.map((item) => (
                <ReceiptRow
                  key={item.id}
                  item={item}
                  maxReceiptTotal={result.maxReceiptTotal}
                  onJumpToInsurance={onJumpToInsurance}
                />
              ))}
            </div>
          </div>

          {/* 재발 연차 */}
          {result.hasRecurrence && recurrenceReceipts.length > 0 && (
            <div>
              <div className="bg-[#F1F4F9] rounded-lg px-3.5 py-2 text-xs font-bold text-slate-800 mb-3 tabular-nums">
                {result.recurrenceYear}년 차 · 재발
              </div>
              <div className="divide-y divide-slate-100">
                {recurrenceReceipts.map((item) => (
                  <ReceiptRow
                    key={item.id}
                    item={item}
                    maxReceiptTotal={result.maxReceiptTotal}
                    onJumpToInsurance={onJumpToInsurance}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 보험이 못 채우는 부분 */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-3.5">보험이 못 채우는 부분</h3>
        <div className="space-y-2.5">
          {result.gapInsights.map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-4 py-3"
            >
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed tabular-nums">
                {insight.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 자세히 */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4">자세히</h3>

        {/* 들 돈 */}
        <div className="mb-5">
          <div className="text-xs font-bold text-slate-900 mb-2">들 돈</div>
          <div className="space-y-2 text-xs sm:text-[13px] tabular-nums border-b border-slate-200 pb-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">급여 진료비 중 내 몫(5%, 상한제)</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.coveredOopAfterCap)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">비급여 치료비</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.nonCoveredTreatmentCost)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">간병비(입원 {result.totalHospitalDays}일)</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.totalCaregivingCost)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">생활비({result.unableTotalMonths}개월)</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.totalLivingCost)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2.5 text-xs sm:text-[13px] font-bold text-slate-900 tabular-nums">
            <span>합계</span>
            <span>{formatManWon(result.totalNeeded)}</span>
          </div>
        </div>

        {/* 받을 보험금 */}
        <div>
          <div className="text-xs font-bold text-slate-900 mb-2">받을 보험금</div>
          <div className="space-y-2 text-xs sm:text-[13px] tabular-nums border-b border-slate-200 pb-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">{silsonLabel}</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.silson)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">진단비</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.diagnosis)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">수술·항암·방사선 정액</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.surgeryChemoRadFixed)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">특정 치료비</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.specificTreatment)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">암주요·하이클래스</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.majorAndHighClass)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">통합 암치료비</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.integrated)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">간병인 사용일당</span>
              <span className="text-slate-900 font-medium">
                {formatManWon(result.insuranceBreakdown.caregivingDaily)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2.5 text-xs sm:text-[13px] font-bold text-slate-900 tabular-nums">
            <span>합계</span>
            <span>{formatManWon(result.totalInsurancePaid)}</span>
          </div>
          <div className="flex items-center justify-between pt-1.5 text-xs sm:text-[13px] font-bold tabular-nums">
            <span className={isDeficit ? 'text-[#B44314]' : 'text-emerald-700'}>
              {isDeficit ? '부족' : '여유'}
            </span>
            <span className={isDeficit ? 'text-[#B44314]' : 'text-emerald-700'}>
              {formatManWon(Math.abs(result.netShortfall))}
            </span>
          </div>
        </div>
      </section>

      {/* 고객에게 보내기 */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-3">고객에게 보내기</h3>
        <button
          type="button"
          onClick={handleCopySummary}
          className={`w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            copied
              ? 'bg-emerald-700 text-white'
              : 'bg-[#18358A] hover:bg-[#132B70] text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>요약을 클립보드에 복사했습니다</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>카톡으로 보낼 요약 복사</span>
            </>
          )}
        </button>
      </section>

      {/* 알아두세요 */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-3">알아두세요</h3>
        <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
          <li>
            고액 치료와 재발을 가정한 예시입니다. 실제 치료는 병기와 병원, 의사 판단에 따라
            다릅니다.
          </li>
          <li>
            급여 진료비는 산정특례 본인부담 5%와 본인부담상한제(1년 단위)를 적용했습니다.
            재발하면 산정특례를 다시 받는 것으로 봅니다.
          </li>
          <li>
            기본 진료비는 건강보험공단의 암종별 1인당 진료비(급여, 2023년. 백혈병은 2020년
            혈액암 자료)를 진단한 해와 재발한 해에 넣었습니다.
          </li>
          <li>
            실손은 세대별 대표 조건으로 계산합니다. 가입 시기와 상품, 갱신에 따라 자기부담률과
            한도가 다르니 증권을 보고 바꾸세요. 1~3세대 입원 한도는 질병당·보상기간 기준이라
            해마다 새로 생기지 않을 수 있습니다. 기본 진료비의 본인부담은 입원으로 보고
            계산했습니다.
          </li>
          <li>
            치료 과정은 해마다 진단 → 수술 → 약물 → 방사선 → 이식 순서로 놓았습니다.
            본인부담상한제, 실손 1년 한도, 통합 암치료비 1년 한도는 그해 앞 단계부터 차감하고,
            &apos;최초 1회&apos; 보험금은 처음 해당하는 단계에서 받는 것으로 계산합니다.
          </li>
          <li>
            정액 보험금은 입력한 금액을 지급 조건에 맞춰 더한 값입니다. 면책·감액 기간, 병원
            등급, 표적·면역항암제의 약관 정의에 따라 달라질 수 있습니다.
          </li>
          <li>상담 참고용이며 보험금 지급을 약속하지 않습니다.</li>
        </ul>
      </section>
    </div>
  );
};

interface ReceiptRowProps {
  item: CalculationResult['receipts'][number];
  maxReceiptTotal: number;
  onJumpToInsurance: (target: InsuranceFocusTarget) => void;
}

const ReceiptRow: React.FC<ReceiptRowProps> = ({
  item,
  maxReceiptTotal,
  onJumpToInsurance,
}) => {
  const lines = item.subtitle.split('\n');
  const topLine = lines[0];
  const bottomLine = lines[1];

  const totalBarCost = item.totalMedicalCost + item.caregivingCost;
  const barRatio = maxReceiptTotal > 0 ? Math.min(1, totalBarCost / maxReceiptTotal) : 0;

  const nhisPct = totalBarCost > 0 ? (item.nhisPaid / totalBarCost) * 100 : 0;
  const silsonPct = totalBarCost > 0 ? (item.silsonPaid / totalBarCost) * 100 : 0;
  const oopPct = totalBarCost > 0 ? Math.max(0, 100 - nhisPct - silsonPct) : 0;

  return (
    <div className="py-3.5 first:pt-1 last:pb-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-bold text-slate-900">{item.title}</span>
        <span
          className={`text-sm font-bold tabular-nums shrink-0 ${
            item.patientOutOfPocket > 0 ? 'text-[#B44314]' : 'text-emerald-700'
          }`}
        >
          내 돈 {formatExactWon(item.patientOutOfPocket)}
        </span>
      </div>

      <p className="mt-1 text-xs text-slate-500 leading-relaxed tabular-nums">{topLine}</p>

      {totalBarCost > 0 && (
        <div className="mt-2 w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full flex rounded-full overflow-hidden transition-all duration-200"
            style={{ width: `${Math.max(barRatio * 100, 3)}%` }}
          >
            {nhisPct > 0 && (
              <div className="h-full bg-slate-400" style={{ width: `${nhisPct}%` }} />
            )}
            {silsonPct > 0 && (
              <div className="h-full bg-[#18358A]" style={{ width: `${silsonPct}%` }} />
            )}
            {oopPct > 0 && (
              <div className="h-full bg-[#B44314]" style={{ width: `${oopPct}%` }} />
            )}
          </div>
        </div>
      )}

      {bottomLine && (
        <p className="mt-1.5 text-xs text-slate-600 tabular-nums">{bottomLine}</p>
      )}

      {item.prompt && (
        <div className="mt-2.5">
          <div className="text-[11px] text-slate-400 mb-1">이때 받는 목돈</div>
          <button
            type="button"
            onClick={() => onJumpToInsurance(item.prompt!.target)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              item.prompt.hasCoverage
                ? 'border border-[#18358A]/30 bg-[#18358A]/6 text-[#18358A] hover:bg-[#18358A]/12'
                : 'border border-dashed border-[#18358A]/45 text-[#18358A] hover:bg-[#18358A]/5'
            }`}
          >
            {item.prompt.label}
          </button>
        </div>
      )}
    </div>
  );
};
