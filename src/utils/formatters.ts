/**
 * Format KRW amounts in crisp Korean financial units matching the reference calculator:
 * - If >= 1억 (100,000,000): "1억 2,773만 원" (rounded to 만 원) or "1억 원"
 * - If >= 1만 (10,000):
 *   - Exact multiples of 10,000 or >= 100만: "396만 원", "8,445만 원"
 *   - Non-multiple of 10,000 when showExactWon is true (e.g. 기본 진료비 395만 8,000원): "395만 8,000원"
 * - If < 10,000: "3,500원" or "0원"
 */
export function formatManWon(won: number): string {
  const sign = won < 0 ? '-' : '';
  const abs = Math.abs(won);
  const man = Math.round(abs / 10_000);

  if (man === 0) {
    if (abs > 0 && abs < 10_000) {
      return `${sign}${Math.round(abs).toLocaleString('ko-KR')}원`;
    }
    return '0원';
  }

  const eok = Math.floor(man / 10_000);
  const remMan = man % 10_000;

  if (eok > 0) {
    if (remMan === 0) {
      return `${sign}${eok.toLocaleString('ko-KR')}억 원`;
    }
    return `${sign}${eok.toLocaleString('ko-KR')}억 ${remMan.toLocaleString('ko-KR')}만 원`;
  }

  return `${sign}${remMan.toLocaleString('ko-KR')}만 원`;
}

export function formatExactWon(won: number): string {
  const sign = won < 0 ? '-' : '';
  const abs = Math.round(Math.abs(won));

  if (abs === 0) return '0원';

  if (abs < 100_000) {
    // e.g. 39,580원
    return `${sign}${abs.toLocaleString('ko-KR')}원`;
  }

  const man = Math.floor(abs / 10_000);
  const remWon = abs % 10_000;

  if (remWon === 0) {
    return formatManWon(won);
  }

  const eok = Math.floor(man / 10_000);
  const remMan = man % 10_000;

  if (eok > 0) {
    return `${sign}${eok.toLocaleString('ko-KR')}억 ${remMan > 0 ? `${remMan.toLocaleString('ko-KR')}만 ` : ''}${remWon.toLocaleString('ko-KR')}원`;
  }

  return `${sign}${remMan.toLocaleString('ko-KR')}만 ${remWon.toLocaleString('ko-KR')}원`;
}

export function formatManInputSummary(man: number): string {
  if (!man || man <= 0) return '0원';
  return formatManWon(man * 10_000);
}
