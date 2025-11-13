export type PersonItemLine = {
  name: string;
  qty: number;
  lineTotal: number;
};

export type PersonBreakdown = {
  items: PersonItemLine[];
  preTaxSubtotal: number;
  taxShare: number;
  tipShare: number;
  miscShare: number;
  totalOwed: number;
};

export type PerPersonResponse = {
  perPerson: Record<string, PersonBreakdown>;
  check: { computedTotal: number; receiptTotal: number; difference: number };
};

export type FinalScreenProps = {
  receiptId?: string;
  onDone?: () => void;
};
