import {
  buildTreatmentDetail,
  CANCER_LIST,
  CAREGIVING_OPTIONS,
  INCOME_BRACKETS,
  SILSON_PRESETS,
} from '../data/cancerData';
import {
  ActiveChemoOption,
  CalculationResult,
  CustomerSituation,
  GapInsight,
  InsuranceProfile,
  ReceiptItem,
  ReceiptPromptInfo,
  SilsonPolicyOverride,
  StepOverrideKey,
  TreatmentDetail,
  TreatmentPhaseState,
} from '../types/calculator';
import { formatExactWon, formatManWon } from './formatters';

export interface CalculatorInputState {
  situation: CustomerSituation;
  basicCostFirstWon: number;
  basicCostRecurrenceWon: number;
  firstPhase: TreatmentPhaseState;
  recurrencePhase: TreatmentPhaseState;
  insurance: InsuranceProfile;
}

const CHEMO_ORDER: ActiveChemoOption[] = ['standard', 'targeted', 'immuno'];

export function getActiveTreatments(phase: TreatmentPhaseState): TreatmentDetail[] {
  const list: TreatmentDetail[] = [];

  const surgeryDetail = buildTreatmentDetail('surgery', phase.surgery, phase.overrides['surgery']);
  if (surgeryDetail) list.push(surgeryDetail);

  for (const chemoKey of CHEMO_ORDER) {
    if (phase.chemo.includes(chemoKey)) {
      const overrideKey: StepOverrideKey = `chemo-${chemoKey}`;
      const chemoDetail = buildTreatmentDetail('chemo', chemoKey, phase.overrides[overrideKey]);
      if (chemoDetail) list.push(chemoDetail);
    }
  }

  const radiationDetail = buildTreatmentDetail(
    'radiation',
    phase.radiation,
    phase.overrides['radiation']
  );
  if (radiationDetail) list.push(radiationDetail);

  const transplantDetail = buildTreatmentDetail(
    'transplant',
    phase.transplant,
    phase.overrides['transplant']
  );
  if (transplantDetail) list.push(transplantDetail);

  return list;
}

export function getEffectiveSilsonPolicy(insurance: InsuranceProfile): SilsonPolicyOverride {
  if (insurance.silsonOverride) {
    return insurance.silsonOverride;
  }
  return SILSON_PRESETS[insurance.silsonGen].policy;
}

export function calculatePlan(input: CalculatorInputState): CalculationResult {
  const cancer = CANCER_LIST.find((c) => c.id === input.situation.cancerId) ?? CANCER_LIST[0];
  const bracket =
    INCOME_BRACKETS.find((b) => b.id === input.situation.incomeBracketId) ?? INCOME_BRACKETS[3];
  const caregivingOpt =
    CAREGIVING_OPTIONS.find((c) => c.id === input.situation.caregivingType) ?? CAREGIVING_OPTIONS[0];
  const silsonPolicy = getEffectiveSilsonPolicy(input.insurance);
  const hasSilson = input.insurance.silsonGen !== 'none';
  const silsonName = hasSilson ? `${input.insurance.silsonGen}세대 실손` : '실손';

  const firstTreatments = getActiveTreatments(input.firstPhase);
  const recurrenceTreatments = input.situation.hasRecurrence
    ? getActiveTreatments(input.recurrencePhase)
    : [];

  interface YearPhaseData {
    phase: 'first' | 'recurrence';
    basicCostWon: number;
    treatments: TreatmentDetail[];
  }

  const phases: YearPhaseData[] = [
    {
      phase: 'first',
      basicCostWon: Math.max(0, input.basicCostFirstWon),
      treatments: firstTreatments,
    },
  ];

  if (input.situation.hasRecurrence) {
    phases.push({
      phase: 'recurrence',
      basicCostWon: Math.max(0, input.basicCostRecurrenceWon),
      treatments: recurrenceTreatments,
    });
  }

  const receipts: ReceiptItem[] = [];

  let totalHospitalBill = 0;
  let totalNhisPaid = 0;
  let totalCoveredOopAfterCap = 0;
  let totalNonCoveredHospitalShare = 0;
  let totalHospitalDays = 0;
  let totalCaregivingCost = 0;
  let totalSilsonPaid = 0;

  // Track annual fixed-benefit counts across phases
  let diagnosisPaid = 0;
  let surgeryChemoRadFixedPaid = 0;
  let specificTreatmentPaid = 0;
  let majorAndHighClassPaid = 0;
  let integratedPaid = 0;

  for (const p of phases) {
    // Track annual limits within this treatment phase (year 1 or recurrence year)
    let remainingCoveredCap = bracket.annualCapWon;
    let remainingNonCoveredInpatientOopCap =
      silsonPolicy.nonCoveredInpatientOopCapMan !== null
        ? silsonPolicy.nonCoveredInpatientOopCapMan * 10_000
        : Infinity;
    let remainingAnnualNonCoveredLimit = silsonPolicy.annualNonCoveredLimitMan * 10_000;

    // 1. 기본 진료 (NHIS 95% covered, 5% patient OOP, inpatient assumption per guidelines)
    const basicBill = p.basicCostWon;
    const basicNhis = Math.round(basicBill * 0.95);
    const basicRawOop = basicBill - basicNhis;
    const basicOopAfterCap = Math.min(basicRawOop, remainingCoveredCap);
    const basicCapRefund = basicRawOop - basicOopAfterCap;
    remainingCoveredCap = Math.max(0, remainingCoveredCap - basicOopAfterCap);

    const basicSilson = hasSilson
      ? Math.round(basicOopAfterCap * (silsonPolicy.coveredInpatientRate / 100))
      : 0;
    const basicPatientOop = basicOopAfterCap - basicSilson;

    totalHospitalBill += basicBill;
    totalNhisPaid += basicNhis + basicCapRefund;
    totalCoveredOopAfterCap += basicOopAfterCap;
    totalSilsonPaid += basicSilson;

    let basicPrompt: ReceiptPromptInfo | null = null;
    if (p.phase === 'first') {
      if (cancer.isSimilarCancer) {
        basicPrompt = {
          label:
            input.insurance.similarCancerDiagMan > 0
              ? `유사암 진단비 ${formatManWon(input.insurance.similarCancerDiagMan * 10_000)}`
              : '유사암 진단비 없음 · 넣어 보기',
          hasCoverage: input.insurance.similarCancerDiagMan > 0,
          target: { section: 'diagnosis', fieldKey: 'similarCancerDiagMan' },
        };
      } else {
        basicPrompt = {
          label:
            input.insurance.generalCancerDiagMan > 0
              ? `일반암 진단비 ${formatManWon(input.insurance.generalCancerDiagMan * 10_000)}`
              : '일반암 진단비 없음 · 넣어 보기',
          hasCoverage: input.insurance.generalCancerDiagMan > 0,
          target: { section: 'diagnosis', fieldKey: 'generalCancerDiagMan' },
        };
      }
    } else {
      basicPrompt = {
        label:
          input.insurance.recurrenceDiagMan > 0
            ? `재진단암 진단비 ${formatManWon(input.insurance.recurrenceDiagMan * 10_000)}`
            : '재진단암 진단비 없음 · 넣어 보기',
        hasCoverage: input.insurance.recurrenceDiagMan > 0,
        target: { section: 'diagnosis', fieldKey: 'recurrenceDiagMan' },
      };
    }

    receipts.push({
      id: `${p.phase}-basic`,
      phase: p.phase,
      title: p.phase === 'first' ? '기본 진료' : '재발 기본 진료',
      subtitle: `검사·입원·급여 치료 등 1년 진료(건강보험 1인당 통계) · 병원비 ${formatManWon(basicBill)}`,
      totalMedicalCost: basicBill,
      caregivingCost: 0,
      nhisPaid: basicNhis + basicCapRefund,
      nhisCapRefund: basicCapRefund,
      silsonPaid: basicSilson,
      patientOutOfPocket: basicPatientOop,
      hospitalDays: 0,
      prompt: basicPrompt,
    });

    // 2. Step treatments in order: surgery -> chemo -> radiation -> transplant
    for (const t of p.treatments) {
      const years = Math.max(1, t.years || 1);
      const totalItemCost = t.includedInBasic ? 0 : Math.max(0, t.cost) * years;
      const itemHospitalDays = t.setting === 'inpatient' ? Math.max(0, t.hospitalDays) : 0;
      const itemCaregivingCost = itemHospitalDays * caregivingOpt.dailyCostWon;

      totalHospitalDays += itemHospitalDays;
      totalCaregivingCost += itemCaregivingCost;

      let itemNhisPaid = 0;
      let itemCapRefund = 0;
      let itemOopAfterCap = 0;
      let itemSilsonPaid = 0;
      let silsonNote = '';

      if (!t.includedInBasic && totalItemCost > 0) {
        totalHospitalBill += totalItemCost;

        if (t.isCovered) {
          // 급여 항목: 95% 건보, 5% 산정특례 본인부담 (연간 상한제 적용)
          const annualCost = totalItemCost / years;
          let annualOopSum = 0;
          for (let y = 0; y < years; y++) {
            const capForYear = y === 0 ? remainingCoveredCap : bracket.annualCapWon;
            const yNhis = Math.round(annualCost * 0.95);
            const yRawOop = annualCost - yNhis;
            const yOop = Math.min(yRawOop, capForYear);
            const yRefund = yRawOop - yOop;
            if (y === 0) {
              remainingCoveredCap = Math.max(0, remainingCoveredCap - yOop);
            }
            itemNhisPaid += yNhis + yRefund;
            itemCapRefund += yRefund;
            annualOopSum += yOop;
          }
          itemOopAfterCap = annualOopSum;
          totalNhisPaid += itemNhisPaid;
          totalCoveredOopAfterCap += itemOopAfterCap;

          if (hasSilson) {
            if (t.setting === 'inpatient') {
              itemSilsonPaid = Math.round(itemOopAfterCap * (silsonPolicy.coveredInpatientRate / 100));
            } else {
              const totalVisits = Math.max(1, t.outpatientVisits) * years;
              const perVisitOop = itemOopAfterCap / totalVisits;
              const perVisitCovered = Math.min(
                perVisitOop * (silsonPolicy.coveredOutpatientRate / 100),
                silsonPolicy.outpatientVisitCapMan * 10_000
              );
              itemSilsonPaid = Math.round(perVisitCovered * totalVisits);
            }
          }
        } else {
          // 비급여 항목
          totalNonCoveredHospitalShare += totalItemCost;
          itemOopAfterCap = totalItemCost;

          if (hasSilson) {
            if (t.setting === 'inpatient') {
              const rate = silsonPolicy.nonCoveredInpatientRate / 100;
              const rawPaid = Math.round(totalItemCost * rate);
              const rawOop = totalItemCost - rawPaid;
              // 5세대 중증 비급여 입원 연간 자기부담 상한제 (예: 500만 원)
              let effectivePaid = rawPaid;
              if (silsonPolicy.nonCoveredInpatientOopCapMan !== null) {
                const maxOopAllowed = remainingNonCoveredInpatientOopCap;
                if (rawOop > maxOopAllowed) {
                  effectivePaid = totalItemCost - maxOopAllowed;
                  remainingNonCoveredInpatientOopCap = 0;
                } else {
                  remainingNonCoveredInpatientOopCap = Math.max(0, remainingNonCoveredInpatientOopCap - rawOop);
                }
              }
              effectivePaid = Math.min(effectivePaid, remainingAnnualNonCoveredLimit);
              remainingAnnualNonCoveredLimit = Math.max(0, remainingAnnualNonCoveredLimit - effectivePaid);
              itemSilsonPaid = Math.round(effectivePaid);
            } else {
              // 비급여 통원 (e.g. 면역항암제 통원 17회)
              const visitsPerYear = Math.max(1, t.outpatientVisits);
              const totalVisits = visitsPerYear * years;
              const perVisitCost = totalItemCost / totalVisits;
              const rawPerVisitPaid = perVisitCost * (silsonPolicy.nonCoveredOutpatientRate / 100);
              const capPerVisit = silsonPolicy.outpatientVisitCapMan * 10_000;
              const cappedPerVisitPaid = Math.min(rawPerVisitPaid, capPerVisit);

              let paidAcrossYears = 0;
              for (let y = 0; y < years; y++) {
                const yearPaid = cappedPerVisitPaid * visitsPerYear;
                const yearLimit = y === 0 ? remainingAnnualNonCoveredLimit : silsonPolicy.annualNonCoveredLimitMan * 10_000;
                const bounded = Math.min(yearPaid, yearLimit);
                if (y === 0) {
                  remainingAnnualNonCoveredLimit = Math.max(0, remainingAnnualNonCoveredLimit - bounded);
                }
                paidAcrossYears += bounded;
              }
              itemSilsonPaid = Math.round(paidAcrossYears);

              if (rawPerVisitPaid > capPerVisit && capPerVisit > 0) {
                silsonNote = `(통원 1회 ${formatManWon(capPerVisit)} 한도)`;
              }
            }
          }
        }
      }

      totalSilsonPaid += itemSilsonPaid;
      const itemPatientOop = itemOopAfterCap - itemSilsonPaid + itemCaregivingCost;

      // Subtitle composition matching Screenshots 4 & 5
      const metaParts: string[] = [];
      if (t.includedInBasic) {
        metaParts.push('병원비는 기본 진료에 포함');
      } else {
        metaParts.push(t.isCovered ? '급여' : '비급여');
      }
      if (t.setting === 'inpatient') {
        metaParts.push(`입원 ${itemHospitalDays}일`);
      } else {
        metaParts.push(`통원 ${t.outpatientVisits}회`);
        if (years > 1) {
          metaParts.push(`${years}년`);
        }
      }
      if (!t.includedInBasic && totalItemCost > 0) {
        metaParts.push(`병원비 ${formatManWon(totalItemCost)}`);
      }
      if (itemCaregivingCost > 0) {
        metaParts.push(`간병비 ${formatManWon(itemCaregivingCost)}`);
      }

      // Build contextual prompt link for Section 3
      let itemPrompt: ReceiptPromptInfo | null = null;
      if (t.category === 'surgery' && t.optionKey === 'robot') {
        itemPrompt = {
          label:
            input.insurance.robotSurgeryMan > 0
              ? `로봇수술비 ${formatManWon(input.insurance.robotSurgeryMan * 10_000)}`
              : '로봇수술비 없음 · 넣어 보기',
          hasCoverage: input.insurance.robotSurgeryMan > 0,
          target: { section: 'surgery_chemo', fieldKey: 'robotSurgeryMan' },
        };
      } else if (t.category === 'surgery' && t.optionKey === 'general') {
        itemPrompt = {
          label:
            input.insurance.cancerSurgeryMan > 0
              ? `암수술비 ${formatManWon(input.insurance.cancerSurgeryMan * 10_000)}`
              : '암수술비 없음 · 넣어 보기',
          hasCoverage: input.insurance.cancerSurgeryMan > 0,
          target: { section: 'surgery_chemo', fieldKey: 'cancerSurgeryMan' },
        };
      } else if (t.category === 'chemo' && t.optionKey === 'immuno') {
        itemPrompt = {
          label:
            input.insurance.immunoChemoMan > 0
              ? `면역항암치료비 ${formatManWon(input.insurance.immunoChemoMan * 10_000)}`
              : '면역항암치료비 없음 · 넣어 보기',
          hasCoverage: input.insurance.immunoChemoMan > 0,
          target: { section: 'surgery_chemo', fieldKey: 'immunoChemoMan' },
        };
      } else if (t.category === 'chemo' && t.optionKey === 'targeted') {
        itemPrompt = {
          label:
            input.insurance.targetedChemoMan > 0
              ? `표적항암치료비 ${formatManWon(input.insurance.targetedChemoMan * 10_000)}`
              : '표적항암치료비 없음 · 넣어 보기',
          hasCoverage: input.insurance.targetedChemoMan > 0,
          target: { section: 'surgery_chemo', fieldKey: 'targetedChemoMan' },
        };
      } else if (t.category === 'radiation' && (t.optionKey === 'proton' || t.optionKey === 'heavy_ion')) {
        itemPrompt = {
          label:
            input.insurance.protonHeavyIonMan > 0
              ? `양성자·중입자 치료비 ${formatManWon(input.insurance.protonHeavyIonMan * 10_000)}`
              : '특정·중입자 치료비 없음 · 넣어 보기',
          hasCoverage: input.insurance.protonHeavyIonMan > 0,
          target: { section: 'surgery_chemo', fieldKey: 'protonHeavyIonMan' },
        };
      } else if (t.category === 'radiation' && t.optionKey === 'imrt') {
        itemPrompt = {
          label:
            input.insurance.imrtRadiationMan > 0
              ? `세기조절 방사선비 ${formatManWon(input.insurance.imrtRadiationMan * 10_000)}`
              : '세기조절 방사선비 없음 · 넣어 보기',
          hasCoverage: input.insurance.imrtRadiationMan > 0,
          target: { section: 'surgery_chemo', fieldKey: 'imrtRadiationMan' },
        };
      } else if (t.category === 'transplant') {
        itemPrompt = {
          label:
            input.insurance.specificTreatmentMan > 0
              ? `특정 치료비 ${formatManWon(input.insurance.specificTreatmentMan * 10_000)}`
              : '특정 치료비 없음 · 넣어 보기',
          hasCoverage: input.insurance.specificTreatmentMan > 0,
          target: { section: 'specific', fieldKey: 'specificTreatmentMan' },
        };
      }

      const silsonLine =
        itemSilsonPaid > 0
          ? `${silsonName} ${formatManWon(itemSilsonPaid)}${silsonNote}`
          : hasSilson && !t.includedInBasic && totalItemCost > 0
          ? `${silsonName} 0원`
          : '';

      receipts.push({
        id: `${p.phase}-${t.id}`,
        phase: p.phase,
        title: t.label,
        subtitle: metaParts.join(' · ') + (silsonLine ? `\n${silsonLine}` : ''),
        totalMedicalCost: totalItemCost,
        caregivingCost: itemCaregivingCost,
        nhisPaid: itemNhisPaid,
        nhisCapRefund: itemCapRefund,
        silsonPaid: itemSilsonPaid,
        patientOutOfPocket: itemPatientOop,
        hospitalDays: itemHospitalDays,
        prompt: itemPrompt,
      });
    }

    // Fixed-benefit payouts for this phase
    if (p.phase === 'first') {
      if (cancer.isSimilarCancer) {
        diagnosisPaid += input.insurance.similarCancerDiagMan * 10_000;
      } else {
        diagnosisPaid += input.insurance.generalCancerDiagMan * 10_000;
        if (cancer.isHighCostCancer) {
          diagnosisPaid += input.insurance.highCostCancerDiagMan * 10_000;
        }
      }
    } else {
      diagnosisPaid += input.insurance.recurrenceDiagMan * 10_000;
    }

    // Surgery / Chemo / Radiation fixed payouts
    const hasSurgery = p.treatments.some((t) => t.category === 'surgery');
    const hasRobot = p.treatments.some((t) => t.category === 'surgery' && t.optionKey === 'robot');
    const hasChemo = p.treatments.some((t) => t.category === 'chemo');
    const hasTargeted = p.treatments.some((t) => t.category === 'chemo' && t.optionKey === 'targeted');
    const hasImmuno = p.treatments.some((t) => t.category === 'chemo' && t.optionKey === 'immuno');
    const hasRadiation = p.treatments.some((t) => t.category === 'radiation');
    const hasImrt = p.treatments.some((t) => t.category === 'radiation' && t.optionKey === 'imrt');
    const hasProtonOrHeavy = p.treatments.some(
      (t) => t.category === 'radiation' && (t.optionKey === 'proton' || t.optionKey === 'heavy_ion')
    );
    const hasTransplant = p.treatments.some((t) => t.category === 'transplant');

    if (hasSurgery) surgeryChemoRadFixedPaid += input.insurance.cancerSurgeryMan * 10_000;
    if (hasRobot) surgeryChemoRadFixedPaid += input.insurance.robotSurgeryMan * 10_000;
    if (hasChemo) surgeryChemoRadFixedPaid += input.insurance.chemoDrugMan * 10_000;
    if (hasTargeted) surgeryChemoRadFixedPaid += input.insurance.targetedChemoMan * 10_000;
    if (hasImmuno) surgeryChemoRadFixedPaid += input.insurance.immunoChemoMan * 10_000;
    if (hasRadiation) surgeryChemoRadFixedPaid += input.insurance.radiationMan * 10_000;
    if (hasImrt) surgeryChemoRadFixedPaid += input.insurance.imrtRadiationMan * 10_000;
    if (hasProtonOrHeavy) surgeryChemoRadFixedPaid += input.insurance.protonHeavyIonMan * 10_000;

    if (hasProtonOrHeavy || hasTransplant) {
      specificTreatmentPaid += input.insurance.specificTreatmentMan * 10_000;
    }

    // 10년 반복 치료비 (암주요치료비 · 하이클래스): paid per year where major treatment occurs
    const chemoItems = p.treatments.filter((t) => t.category === 'chemo');
    const maxChemoYears = chemoItems.reduce(
      (maxY, t) => Math.max(maxY, Math.max(1, t.years || 1)),
      0
    );
    const majorYearsInPhase = Math.max(p.treatments.length > 0 ? 1 : 0, maxChemoYears);

    for (let y = 1; y <= majorYearsInPhase; y++) {
      majorAndHighClassPaid += input.insurance.majorTreatmentAnnualMan * 10_000;
      const hasNonCoveredInYear =
        y === 1
          ? p.treatments.some((t) => !t.isCovered)
          : chemoItems.some((t) => !t.isCovered && Math.max(1, t.years || 1) >= y);
      if (hasNonCoveredInYear) {
        majorAndHighClassPaid += input.insurance.highClassNonCoveredAnnualMan * 10_000;
      }
    }

    // 통합 암치료비 (항목별 연간 정액)
    if (p.treatments.length > 0 && input.insurance.integratedPerItemMan > 0) {
      const distinctCategories = new Set(p.treatments.map((t) => t.category)).size;
      integratedPaid += input.insurance.integratedPerItemMan * 10_000 * distinctCategories;
    }
  }

  const caregivingDailyPaid =
    totalHospitalDays *
    (input.insurance.caregiverDailyMan + input.insurance.hospitalDailyMan) *
    10_000;

  const totalPatientHospitalShare = totalCoveredOopAfterCap + totalNonCoveredHospitalShare;
  const totalPatientMedicalAndCare = totalPatientHospitalShare + totalCaregivingCost;

  const unableTotalMonths =
    Math.max(0, input.situation.unableMonthsFirst) +
    (input.situation.hasRecurrence ? Math.max(0, input.situation.unableMonthsRecurrence) : 0);
  const totalLivingCost = unableTotalMonths * Math.max(0, input.situation.monthlyLivingCostMan) * 10_000;

  const totalLumpSumInsurance =
    diagnosisPaid +
    surgeryChemoRadFixedPaid +
    specificTreatmentPaid +
    majorAndHighClassPaid +
    integratedPaid +
    caregivingDailyPaid;

  const totalNeeded = totalPatientMedicalAndCare + totalLivingCost;
  const totalInsurancePaid = totalSilsonPaid + totalLumpSumInsurance;
  const netShortfall = totalNeeded - totalInsurancePaid;

  const maxReceiptTotal = receipts.reduce(
    (max, r) => Math.max(max, r.totalMedicalCost + r.caregivingCost),
    1
  );

  // Build contextual gap insights ("보험이 못 채우는 부분")
  const gapInsights: GapInsight[] = [];

  // Check outpatient non-covered drug cap gap
  for (const r of receipts) {
    if (r.totalMedicalCost >= 10_000_000 && r.silsonPaid < r.totalMedicalCost * 0.5 && r.hospitalDays === 0) {
      const phaseLabel = r.phase === 'first' ? '1년 차' : `${input.situation.recurrenceYear}년 차`;
      const visits = r.subtitle.match(/통원 (\d+)회/)?.[1];
      if (hasSilson && visits) {
        const capPerVisit = silsonPolicy.outpatientVisitCapMan * 10_000;
        gapInsights.push({
          id: `outpatient-cap-${r.id}`,
          title: `${phaseLabel} ${r.title} 통원 한도 초과`,
          body: `${phaseLabel} ${r.title}는 통원 치료라 ${formatManWon(r.totalMedicalCost)} 중 실손은 1회 한도 ${formatManWon(
            capPerVisit
          )} × ${visits}회, 최대 ${formatManWon(r.silsonPaid)}만 줍니다. 입원해서 받으면 달라질 수 있습니다.`,
        });
      } else if (!hasSilson) {
        gapInsights.push({
          id: `no-silson-${r.id}`,
          title: `${phaseLabel} ${r.title} 비급여 전액 부담`,
          body: `${phaseLabel} ${r.title} 비용 ${formatManWon(
            r.totalMedicalCost
          )}은 비급여 항목이며 실손보험이 없어 전액 환자 부담입니다.`,
        });
      }
    }
  }

  // Caregiving + living cost insight
  if (totalCaregivingCost + totalLivingCost > 0) {
    const parts: string[] = [];
    if (totalCaregivingCost > 0) parts.push(`간병비 ${formatManWon(totalCaregivingCost)}`);
    if (totalLivingCost > 0) parts.push(`생활비 ${formatManWon(totalLivingCost)}`);
    gapInsights.push({
      id: 'non-silson-living-care',
      title: '실손이 보장하지 않는 간병비·생활비',
      body: `${parts.join('과 ')}은 실손의료비가 주지 않습니다. 진단비나 암주요치료비, 간병일당 같은 정액 보험으로 대비해야 합니다.`,
    });
  }

  // Similar cancer notice if thyroid
  if (cancer.isSimilarCancer && input.insurance.generalCancerDiagMan > 0 && input.insurance.similarCancerDiagMan === 0) {
    gapInsights.push({
      id: 'similar-cancer-notice',
      title: '갑상선암은 유사암 진단비 기준 적용',
      body: '갑상선암은 대부분의 보험에서 일반암이 아닌 유사암으로 분류되어, 일반암 진단비 대신 유사암 진단비 한도로 지급됩니다.',
    });
  }

  if (gapInsights.length === 0 && netShortfall <= 0) {
    gapInsights.push({
      id: 'well-covered',
      title: '치료비와 생활비 방어 여력이 충분합니다',
      body: '현재 가정한 치료 과정과 소득 공백 기간에 대해 실손과 정액 보험금 합계가 예상 지출을 상회합니다.',
    });
  }

  return {
    cancerName: cancer.name,
    isSimilarCancer: Boolean(cancer.isSimilarCancer),
    isHighCostCancer: Boolean(cancer.isHighCostCancer),
    hasRecurrence: input.situation.hasRecurrence,
    recurrenceYear: input.situation.recurrenceYear,
    totalHospitalBill,
    totalNhisPaid,
    totalPatientHospitalShare,
    totalNonCoveredHospitalShare,
    totalHospitalDays,
    totalCaregivingCost,
    totalPatientMedicalAndCare,
    totalSilsonPaid,
    unableTotalMonths,
    totalLivingCost,
    totalLumpSumInsurance,
    totalNeeded,
    totalInsurancePaid,
    netShortfall,
    coveredOopAfterCap: totalCoveredOopAfterCap,
    nonCoveredTreatmentCost: totalNonCoveredHospitalShare,
    insuranceBreakdown: {
      silson: totalSilsonPaid,
      diagnosis: diagnosisPaid,
      surgeryChemoRadFixed: surgeryChemoRadFixedPaid,
      specificTreatment: specificTreatmentPaid,
      majorAndHighClass: majorAndHighClassPaid,
      integrated: integratedPaid,
      caregivingDaily: caregivingDailyPaid,
    },
    receipts,
    maxReceiptTotal,
    gapInsights,
  };
}

export function buildKakaoSummaryText(result: CalculationResult, silsonGen: string): string {
  const headline = result.hasRecurrence
    ? `${result.cancerName}(${result.recurrenceYear}년 차 재발 가정) 10년 치료비·생활비 점검`
    : `${result.cancerName}(재발 없음 가정) 10년 치료비·생활비 점검`;

  const silsonLabel = silsonGen === 'none' ? '실손 없음' : `${silsonGen}세대 실손`;
  const balanceLine =
    result.netShortfall > 0
      ? `▶ 예상 부족 자금: 약 ${formatManWon(result.netShortfall)}`
      : result.netShortfall < 0
      ? `▶ 예상 여유 자금: 약 ${formatManWon(Math.abs(result.netShortfall))}`
      : '▶ 예상 부족 자금: 0원';

  const lines = [
    `[암 치료비 계산기 요약]`,
    headline,
    ``,
    `■ 10년 예상 지출: ${formatManWon(result.totalNeeded)}`,
    `- 병원비 총액: ${formatManWon(result.totalHospitalBill)} (건강보험 ${formatManWon(
      result.totalNhisPaid
    )} / 환자 부담 ${formatManWon(result.totalPatientHospitalShare)})`,
    `- 간병비(입원 ${result.totalHospitalDays}일): ${formatManWon(result.totalCaregivingCost)}`,
    `- 일 못 하는 ${result.unableTotalMonths}개월 생활비: ${formatManWon(result.totalLivingCost)}`,
    ``,
    `■ 예상 보험금 합계: ${formatManWon(result.totalInsurancePaid)}`,
    `- ${silsonLabel}: ${formatManWon(result.totalSilsonPaid)}`,
    `- 정액 보험금(진단비·수술·항암 등): ${formatManWon(result.totalLumpSumInsurance)}`,
    ``,
    balanceLine,
    ``,
    `※ 건강보험 통계 및 고액 치료 예시 기준이며 실제 병원과 약관에 따라 다릅니다.`,
  ];

  return lines.join('\n');
}
