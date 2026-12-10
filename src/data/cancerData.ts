import {
  ActiveChemoOption,
  CancerId,
  CaregivingType,
  ChemoOption,
  InsuranceProfile,
  RadiationOption,
  SilsonGeneration,
  SilsonPolicyOverride,
  SurgeryOption,
  TransplantOption,
  TreatmentDetail,
} from '../types/calculator';

export interface CancerInfo {
  id: CancerId;
  name: string;
  /** 건강보험 1인당 급여 진료비 (원/년, 2023 건강보험 통계, 백혈병은 혈액암 통계 기준) */
  annualBasicCost: number;
  isSimilarCancer?: boolean;
  isHighCostCancer?: boolean;
  showTransplant?: boolean;
  defaultFirst: {
    surgery: SurgeryOption;
    chemo: ActiveChemoOption[];
    radiation: RadiationOption;
    transplant: TransplantOption;
  };
  defaultRecurrence: {
    surgery: SurgeryOption;
    chemo: ActiveChemoOption[];
    radiation: RadiationOption;
    transplant: TransplantOption;
  };
}

export const CANCER_LIST: CancerInfo[] = [
  {
    id: 'stomach',
    name: '위암',
    annualBasicCost: 3_958_000,
    isHighCostCancer: true,
    defaultFirst: { surgery: 'robot', chemo: ['standard'], radiation: 'none', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'none', transplant: 'none' },
  },
  {
    id: 'colorectal',
    name: '대장암',
    annualBasicCost: 4_280_000,
    defaultFirst: { surgery: 'robot', chemo: ['targeted'], radiation: 'none', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['targeted'], radiation: 'imrt', transplant: 'none' },
  },
  {
    id: 'lung',
    name: '폐암',
    annualBasicCost: 6_840_000,
    isHighCostCancer: true,
    defaultFirst: { surgery: 'general', chemo: ['targeted'], radiation: 'imrt', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'imrt', transplant: 'none' },
  },
  {
    id: 'liver',
    name: '간암',
    annualBasicCost: 6_120_000,
    isHighCostCancer: true,
    defaultFirst: { surgery: 'general', chemo: ['immuno'], radiation: 'proton', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'heavy_ion', transplant: 'none' },
  },
  {
    id: 'pancreas',
    name: '췌장암',
    annualBasicCost: 7_950_000,
    isHighCostCancer: true,
    defaultFirst: { surgery: 'general', chemo: ['targeted'], radiation: 'heavy_ion', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'none', transplant: 'none' },
  },
  {
    id: 'breast',
    name: '유방암',
    annualBasicCost: 4_460_000,
    defaultFirst: { surgery: 'robot', chemo: ['targeted'], radiation: 'imrt', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'imrt', transplant: 'none' },
  },
  {
    id: 'prostate',
    name: '전립선암',
    annualBasicCost: 3_420_000,
    defaultFirst: { surgery: 'robot', chemo: [], radiation: 'heavy_ion', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['targeted'], radiation: 'imrt', transplant: 'none' },
  },
  {
    id: 'thyroid',
    name: '갑상선암',
    annualBasicCost: 1_890_000,
    isSimilarCancer: true,
    defaultFirst: { surgery: 'robot', chemo: [], radiation: 'none', transplant: 'none' },
    defaultRecurrence: { surgery: 'general', chemo: ['targeted'], radiation: 'none', transplant: 'none' },
  },
  {
    id: 'cervix',
    name: '자궁경부암',
    annualBasicCost: 3_650_000,
    defaultFirst: { surgery: 'robot', chemo: ['standard'], radiation: 'imrt', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'imrt', transplant: 'none' },
  },
  {
    id: 'kidney',
    name: '신장암',
    annualBasicCost: 4_150_000,
    defaultFirst: { surgery: 'robot', chemo: ['targeted'], radiation: 'none', transplant: 'none' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'none', transplant: 'none' },
  },
  {
    id: 'leukemia',
    name: '백혈병',
    annualBasicCost: 14_800_000,
    isHighCostCancer: true,
    showTransplant: true,
    defaultFirst: { surgery: 'none', chemo: ['targeted'], radiation: 'none', transplant: 'allogeneic' },
    defaultRecurrence: { surgery: 'none', chemo: ['immuno'], radiation: 'none', transplant: 'allogeneic' },
  },
];

export interface IncomeBracket {
  id: string;
  label: string;
  annualCapWon: number;
}

export const INCOME_BRACKETS: IncomeBracket[] = [
  { id: '1', label: '1분위 (기초·최저)', annualCapWon: 890_000 },
  { id: '2_3', label: '2~3분위 (하위)', annualCapWon: 1_110_000 },
  { id: '4_5', label: '4~5분위 (중하위)', annualCapWon: 1_670_000 },
  { id: '6_7', label: '6~7분위 (중간)', annualCapWon: 3_260_000 },
  { id: '8', label: '8분위 (중상위)', annualCapWon: 4_580_000 },
  { id: '9', label: '9분위 (상위)', annualCapWon: 5_560_000 },
  { id: '10', label: '10분위 (최상위)', annualCapWon: 8_260_000 },
];

export interface CaregivingOption {
  id: CaregivingType;
  label: string;
  dailyCostWon: number;
}

export const CAREGIVING_OPTIONS: CaregivingOption[] = [
  { id: 'hire_15', label: '간병인 고용 · 하루 15만 원', dailyCostWon: 150_000 },
  { id: 'hire_12', label: '간병인 고용 · 하루 12만 원', dailyCostWon: 120_000 },
  { id: 'hire_18', label: '간병인 고용 · 하루 18만 원', dailyCostWon: 180_000 },
  { id: 'integrated_2', label: '간호·간병통합서비스 · 하루 2만 원', dailyCostWon: 20_000 },
  { id: 'family_0', label: '가족 간병 · 간병비 0원', dailyCostWon: 0 },
];

export interface SilsonPreset {
  gen: SilsonGeneration;
  label: string;
  description: string;
  policy: SilsonPolicyOverride;
}

export const SILSON_PRESETS: Record<SilsonGeneration, SilsonPreset> = {
  none: {
    gen: 'none',
    label: '없음',
    description: '실손의료비에 가입하지 않았거나 보장 대상이 아닙니다.',
    policy: {
      coveredInpatientRate: 0,
      coveredOutpatientRate: 0,
      nonCoveredInpatientRate: 0,
      nonCoveredOutpatientRate: 0,
      outpatientVisitCapMan: 0,
      nonCoveredInpatientOopCapMan: null,
      annualNonCoveredLimitMan: 0,
    },
  },
  '1': {
    gen: '1',
    label: '1세대',
    description: '2009년 9월까지 가입. 입원은 본인부담금 100%(질병당 1억 한도)를 보장하고, 통원은 1일 30만 원 한도입니다.',
    policy: {
      coveredInpatientRate: 100,
      coveredOutpatientRate: 100,
      nonCoveredInpatientRate: 100,
      nonCoveredOutpatientRate: 100,
      outpatientVisitCapMan: 30,
      nonCoveredInpatientOopCapMan: null,
      annualNonCoveredLimitMan: 10000,
    },
  },
  '2': {
    gen: '2',
    label: '2세대',
    description: '2009년 10월~2017년 3월 가입. 입원 자기부담 10%(급여·비급여 90% 보상), 통원은 1회 25만 원 한도입니다.',
    policy: {
      coveredInpatientRate: 90,
      coveredOutpatientRate: 90,
      nonCoveredInpatientRate: 90,
      nonCoveredOutpatientRate: 90,
      outpatientVisitCapMan: 25,
      nonCoveredInpatientOopCapMan: 200,
      annualNonCoveredLimitMan: 5000,
    },
  },
  '3': {
    gen: '3',
    label: '3세대',
    description: '2017년 4월~2021년 6월 가입. 급여 90%·비급여 80%를 보상하며 통원은 1회 25만 원 한도입니다.',
    policy: {
      coveredInpatientRate: 90,
      coveredOutpatientRate: 90,
      nonCoveredInpatientRate: 80,
      nonCoveredOutpatientRate: 80,
      outpatientVisitCapMan: 25,
      nonCoveredInpatientOopCapMan: 200,
      annualNonCoveredLimitMan: 5000,
    },
  },
  '4': {
    gen: '4',
    label: '4세대',
    description: '2021년 7월~2026년 4월 가입. 급여 80%·비급여 70%를 보상하며 통원은 1회 20만 원 한도입니다.',
    policy: {
      coveredInpatientRate: 80,
      coveredOutpatientRate: 80,
      nonCoveredInpatientRate: 70,
      nonCoveredOutpatientRate: 70,
      outpatientVisitCapMan: 20,
      nonCoveredInpatientOopCapMan: null,
      annualNonCoveredLimitMan: 5000,
    },
  },
  '5': {
    gen: '5',
    label: '5세대',
    description: '2026년 5월부터 가입. 중증(암) 비급여는 상급·종합병원 입원 자기부담이 1년 500만 원까지입니다.',
    policy: {
      coveredInpatientRate: 80,
      coveredOutpatientRate: 80,
      nonCoveredInpatientRate: 70,
      nonCoveredOutpatientRate: 70,
      outpatientVisitCapMan: 20,
      nonCoveredInpatientOopCapMan: 500,
      annualNonCoveredLimitMan: 5000,
    },
  },
};

export const SURGERY_OPTIONS: { key: SurgeryOption; label: string }[] = [
  { key: 'none', label: '안 함' },
  { key: 'general', label: '일반 수술' },
  { key: 'robot', label: '로봇수술' },
];

export const CHEMO_OPTIONS: { key: ChemoOption; label: string }[] = [
  { key: 'none', label: '안 함' },
  { key: 'standard', label: '일반 항암' },
  { key: 'targeted', label: '표적항암' },
  { key: 'immuno', label: '면역항암' },
];

export const RADIATION_OPTIONS: { key: RadiationOption; label: string }[] = [
  { key: 'none', label: '안 함' },
  { key: 'standard', label: '일반' },
  { key: 'imrt', label: '세기조절' },
  { key: 'proton', label: '양성자' },
  { key: 'heavy_ion', label: '중입자' },
];

export const TRANSPLANT_OPTIONS: { key: TransplantOption; label: string }[] = [
  { key: 'none', label: '안 함' },
  { key: 'autologous', label: '자가이식' },
  { key: 'allogeneic', label: '동종이식' },
];

export function buildTreatmentDetail(
  category: 'surgery' | 'chemo' | 'radiation' | 'transplant',
  optionKey: string,
  override?: Partial<TreatmentDetail>
): TreatmentDetail | null {
  if (optionKey === 'none') return null;

  let base: TreatmentDetail;

  if (category === 'surgery') {
    if (optionKey === 'general') {
      base = {
        id: `surgery-${optionKey}`,
        category: 'surgery',
        optionKey,
        label: '일반 수술',
        cost: 0,
        isCovered: true,
        includedInBasic: true,
        setting: 'inpatient',
        hospitalDays: 7,
        outpatientVisits: 0,
        years: 1,
      };
    } else {
      base = {
        id: `surgery-${optionKey}`,
        category: 'surgery',
        optionKey,
        label: '로봇수술',
        cost: 10_000_000,
        isCovered: false,
        includedInBasic: false,
        setting: 'inpatient',
        hospitalDays: 7,
        outpatientVisits: 0,
        years: 1,
      };
    }
  } else if (category === 'chemo') {
    if (optionKey === 'standard') {
      base = {
        id: `chemo-${optionKey}`,
        category: 'chemo',
        optionKey,
        label: '일반 항암약물',
        cost: 0,
        isCovered: true,
        includedInBasic: true,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 8,
        years: 1,
      };
    } else if (optionKey === 'targeted') {
      base = {
        id: `chemo-${optionKey}`,
        category: 'chemo',
        optionKey,
        label: '표적항암제',
        cost: 48_000_000,
        isCovered: false,
        includedInBasic: false,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 16,
        years: 1,
      };
    } else {
      base = {
        id: `chemo-${optionKey}`,
        category: 'chemo',
        optionKey,
        label: '면역항암제',
        cost: 73_000_000,
        isCovered: false,
        includedInBasic: false,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 17,
        years: 1,
      };
    }
  } else if (category === 'radiation') {
    if (optionKey === 'standard') {
      base = {
        id: `radiation-${optionKey}`,
        category: 'radiation',
        optionKey,
        label: '일반 방사선',
        cost: 0,
        isCovered: true,
        includedInBasic: true,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 25,
        years: 1,
      };
    } else if (optionKey === 'imrt') {
      base = {
        id: `radiation-${optionKey}`,
        category: 'radiation',
        optionKey,
        label: '세기조절 방사선',
        cost: 6_000_000,
        isCovered: true,
        includedInBasic: false,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 28,
        years: 1,
      };
    } else if (optionKey === 'proton') {
      base = {
        id: `radiation-${optionKey}`,
        category: 'radiation',
        optionKey,
        label: '양성자 치료',
        cost: 20_000_000,
        isCovered: false,
        includedInBasic: false,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 20,
        years: 1,
      };
    } else {
      base = {
        id: `radiation-${optionKey}`,
        category: 'radiation',
        optionKey,
        label: '중입자 치료',
        cost: 55_000_000,
        isCovered: false,
        includedInBasic: false,
        setting: 'outpatient',
        hospitalDays: 0,
        outpatientVisits: 12,
        years: 1,
      };
    }
  } else {
    if (optionKey === 'autologous') {
      base = {
        id: `transplant-${optionKey}`,
        category: 'transplant',
        optionKey,
        label: '자가 조혈모세포이식',
        cost: 15_000_000,
        isCovered: true,
        includedInBasic: false,
        setting: 'inpatient',
        hospitalDays: 21,
        outpatientVisits: 0,
        years: 1,
      };
    } else {
      base = {
        id: `transplant-${optionKey}`,
        category: 'transplant',
        optionKey,
        label: '동종 조혈모세포이식',
        cost: 40_000_000,
        isCovered: true,
        includedInBasic: false,
        setting: 'inpatient',
        hospitalDays: 30,
        outpatientVisits: 0,
        years: 1,
      };
    }
  }

  return {
    ...base,
    ...override,
  };
}

export const EMPTY_INSURANCE: InsuranceProfile = {
  silsonGen: '5',
  silsonOverride: null,
  generalCancerDiagMan: 0,
  similarCancerDiagMan: 0,
  highCostCancerDiagMan: 0,
  recurrenceDiagMan: 0,
  cancerSurgeryMan: 0,
  robotSurgeryMan: 0,
  chemoDrugMan: 0,
  targetedChemoMan: 0,
  immunoChemoMan: 0,
  radiationMan: 0,
  imrtRadiationMan: 0,
  protonHeavyIonMan: 0,
  majorTreatmentAnnualMan: 0,
  highClassNonCoveredAnnualMan: 0,
  integratedPerItemMan: 0,
  specificTreatmentMan: 0,
  caregiverDailyMan: 0,
  hospitalDailyMan: 0,
};

export const CLEAR_ALL_INSURANCE: InsuranceProfile = {
  ...EMPTY_INSURANCE,
  silsonGen: 'none',
};

export const SAMPLE_INSURANCE: InsuranceProfile = {
  silsonGen: '5',
  silsonOverride: null,
  generalCancerDiagMan: 5000,
  similarCancerDiagMan: 1000,
  highCostCancerDiagMan: 2000,
  recurrenceDiagMan: 2000,
  cancerSurgeryMan: 500,
  robotSurgeryMan: 1000,
  chemoDrugMan: 500,
  targetedChemoMan: 3000,
  immunoChemoMan: 3000,
  radiationMan: 300,
  imrtRadiationMan: 500,
  protonHeavyIonMan: 1000,
  majorTreatmentAnnualMan: 1000,
  highClassNonCoveredAnnualMan: 2000,
  integratedPerItemMan: 0,
  specificTreatmentMan: 0,
  caregiverDailyMan: 15,
  hospitalDailyMan: 5,
};
