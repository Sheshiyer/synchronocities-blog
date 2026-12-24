export const LEDGER_NAME = 'A Ledger of Resemblances';

const ledgerKeys = new Set(['lorenz kundli', 'lorenz-kundli', 'cluster:lorenz-kundli']);

export function formatArchiveLabel(value: string): string {
  return ledgerKeys.has(value.toLowerCase()) ? LEDGER_NAME : value;
}

export function formatArchiveTerms(values: string[]): string[] {
  return [...new Set(values.map(formatArchiveLabel))];
}
