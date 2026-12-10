export type CancerId =
  | 'stomach'
  | 'colorectal'
  | 'lung'
  | 'liver'
  | 'pancreas'
  | 'breast'
  | 'prostate'
  | 'thyroid'
  | 'cervix'
  | 'kidney'
  | 'leukemia';

export type SurgeryOption = 'none' | 'general' | 'robot';
export type ChemoOption = 'none' | 'standard' | 'targeted' | 'immuno';
export type ActiveChemoOption = Exclude<ChemoOption, 'none'>;
export type RadiationOption = 'none' | 'standard' | 'imrt' | 'proton' | 'heavy_ion';
export type TransplantOption = 'none' | 'autologous' | 'allogeneic';

export type StepOverrideKey =
  | 'surgery'
  | 'chemo-standard'
  | 'chemo-targeted'
  | 'chemo-immuno'
  | 'radiation'
  | 'transplant';

export type CaregivingType = 'hire_15' | 'hire_12' | 'hire_18' | 'integrated_2' | 'family_0';

export type SilsonGeneration = 'none' | '1' | '2' | '3' | '4' | '5';

export interface TreatmentDetail {
  id: string;
  category: 'surgery' | 'chemo' | 'radiation' | 'transplant';
  optionKey: string;
  label: string;
  /** Total cost (or annual cost if years > 1 for drug) in KRW */
  cost: number;
  /** Whether covered by National Health Insurance (급여 = true, 비급여 = false) */
  isCovered: boolean;
  /** Whether already bundled inside basic annual NHIS treatment cost */
  includedInBasic: boolean;
  /** Inpatient vs outpatient setting */
  setting: 'inpatient' | 'outpatient';
  /** Number of inpatient hospital days (when setting === 'inpatient') */
  hospitalDays: number;
  /** Number of outpatient visits per year (when setting === 'outpatient') */
  outpatientVisits: number;
  /** Duration in years (primarily for systemic drug therapy) */
  years: number;
}

export interface TreatmentPhaseState {
  surgery: SurgeryOption;
  chemo: ActiveChemoOption[];
  radiation: RadiationOption;
  transplant: TransplantOption;
  /** Custom overrides per treatment step so clicking '바꾸기' preserves edits */
  overrides: Partial<Record<StepOverrideKey, Partial<TreatmentDetail>>>;
}

export interface CustomerSituation {
  cancerId: CancerId;
  hasRecurrence: boolean;
  recurrenceYear: number; // e.g., 2..9 (default 3)
  incomeBracketId: string; // e.g., '6_7'
  caregivingType: CaregivingType;
  monthlyLivingCostMan: number; // default 300 (만 원)
  unableMonthsFirst: number; // default 12 (개월)
  unableMonthsRecurrence: number; // default 6 (개월)
}

export interface SilsonPolicyOverride {
  coveredInpatientRate: number; // % compensated (e.g., 80 for 5th gen)
  coveredOutpatientRate: number;
  nonCoveredInpatientRate: number; // % compensated (e.g., 70 for 5th gen)
  nonCoveredOutpatientRate: number;
  outpatientVisitCapMan: number; // per-visit cap in 만 원 (e.g., 20)
  nonCoveredInpatientOopCapMan: number | null; // annual OOP cap for severe disease (5th gen = 500만 원), null if none
  annualNonCoveredLimitMan: number; // e.g., 5000 (만 원)
}

export interface InsuranceProfile {
  silsonGen: SilsonGeneration;
  silsonOverride: SilsonPolicyOverride | null;

  // 진단비 (만 원)
  generalCancerDiagMan: number;
  similarCancerDiagMan: number;
  highCostCancerDiagMan: number;
  recurrenceDiagMan: number;

  // 수술·항암 치료비 정액 (만 원)
  cancerSurgeryMan: number;
  robotSurgeryMan: number;
  chemoDrugMan: number;
  targetedChemoMan: number;
  immunoChemoMan: number;
  radiationMan: number;
  imrtRadiationMan: number;
  protonHeavyIonMan: number;

  // 10년 반복 치료비 (만 원 / 년)
  majorTreatmentAnnualMan: number;
  highClassNonCoveredAnnualMan: number;

  // 통합 암치료비 항목별 (만 원 / 항목·년)
  integratedPerItemMan: number;

  // 특정 치료비 정액 (만 원)
  specificTreatmentMan: number;

  // 간병 (만 원 / 일)
  caregiverDailyMan: number;
  hospitalDailyMan: number;
}

export type InsuranceFocusTarget = {
  section:
    | 'silson'
    | 'diagnosis'
    | 'surgery_chemo'
    | 'major_repeat'
    | 'integrated'
    | 'specific'
    | 'caregiving';
  fieldKey?: keyof InsuranceProfile;
  label?: string;
};

export interface ReceiptPromptInfo {
  label: string;
  hasCoverage: boolean;
  coveredText?: string;
  target: InsuranceFocusTarget;
}

export interface ReceiptItem {
  id: string;
  phase: 'first' | 'recurrence';
  title: string;
  subtitle: string;
  totalMedicalCost: number; // 병원비
  caregivingCost: number; // 간병비
  nhisPaid: number; // 건강보험이 냄
  nhisCapRefund: number; // 본인부담상한제 감면
  silsonPaid: number; // 실손이 돌려줌
  patientOutOfPocket: number; // 내 돈 (병원비 본인부담 - 실손 + 간병비)
  hospitalDays: number;
  prompt: ReceiptPromptInfo | null;
}

export interface GapInsight {
  id: string;
  title: string;
  body: string;
}

export interface CalculationResult {
  cancerName: string;
  isSimilarCancer: boolean;
  isHighCostCancer: boolean;
  hasRecurrence: boolean;
  recurrenceYear: number;

  // Headline totals (KRW)
  totalHospitalBill: number; // 병원비 총액
  totalNhisPaid: number; // 건강보험 부담액
  totalPatientHospitalShare: number; // 환자 병원비 부담액
  totalNonCoveredHospitalShare: number; // 그 중 비급여
  totalHospitalDays: number;
  totalCaregivingCost: number; // 간병비
  totalPatientMedicalAndCare: number; // 병원비·간병비 중 내 몫
  totalSilsonPaid: number; // 실손이 돌려주는 돈
  unableTotalMonths: number;
  totalLivingCost: number; // 일 못 하는 기간 생활비
  totalLumpSumInsurance: number; // 목돈 보험(진단비 등)
  totalNeeded: number; // 들 돈 합계 (병원비·간병비 중 내 몫 + 생활비)
  totalInsurancePaid: number; // 받을 보험금 합계 (실손 + 목돈 보험)
  netShortfall: number; // 모자란 돈 (양수면 부족, 음수면 여유)

  // Detailed breakdown for '자세히'
  coveredOopAfterCap: number; // 급여 진료비 중 내 몫(5%, 상한제)
  nonCoveredTreatmentCost: number; // 비급여 치료비

  insuranceBreakdown: {
    silson: number;
    diagnosis: number;
    surgeryChemoRadFixed: number;
    specificTreatment: number;
    majorAndHighClass: number;
    integrated: number;
    caregivingDaily: number;
  };

  receipts: ReceiptItem[];
  maxReceiptTotal: number;
  gapInsights: GapInsight[];
}
