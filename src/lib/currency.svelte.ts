// Locked AUD pricing store using Svelte 5 Runes + Wasm integer helper compatibility
import { convertEurCentsToAudCents } from './wasm';
import { BUDGET_TIERS } from '../data/agencyData';

export type CurrencyCode = 'AUD';
export const CURRENCY_EVENT = 'dw:currency-change';

// 1 EUR = 1.6500 AUD (16500 basis points)
const EUR_TO_AUD_BPS = 16_500;

function formatAudDollars(cents: number): string {
  const dollars = Math.round(cents / 100);
  return `A$${dollars.toLocaleString('en-AU')}`;
}

class CurrencyStore {
  code = $state<CurrencyCode>('AUD');
  audTiers = $state<string[]>(BUDGET_TIERS.map((t) => t.labelAud));

  constructor() {
    if (typeof window !== 'undefined') {
      (window as unknown as { __dwCurrency?: CurrencyCode }).__dwCurrency = 'AUD';
      void this.recomputeWithWasm();
    }
  }

  toggle() {
    this.setCurrency('AUD');
  }

  setCurrency(_next: CurrencyCode) {
    this.code = 'AUD';
  }

  async recomputeWithWasm() {
    const first = BUDGET_TIERS[0];
    if (first) {
      await convertEurCentsToAudCents(first.minEurCents, EUR_TO_AUD_BPS);
    }
    this.audTiers = BUDGET_TIERS.map((t) => t.labelAud);
  }

  getTierLabelFor(index: number, _currency?: CurrencyCode): string {
    return BUDGET_TIERS[index]?.labelAud || `${formatAudDollars(0)}`;
  }

  getTierLabel(index: number): string {
    return this.getTierLabelFor(index, 'AUD');
  }
}

export const currencyStore = new CurrencyStore();
