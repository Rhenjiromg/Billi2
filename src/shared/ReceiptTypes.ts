export interface AssignItemsProps {
  names: string[];
  items: ReceiptItem[];
  onCancel?: () => void;
  onSubmit: () => void;
  id: string;
}

export type ReceiptItem = {
  name: string;
  price: number;
  amount: number;
  individualPrice: number;
  priceAfterTax: number;
  priceAfterTaxAndGratuity: number;
  assignedTo: null | string[];
};

export type Misc = { amount: number; description: string };

export type ReceiptParseResponse = {
  id: string;
  result: {
    items: ReceiptItem[];
    subtotal: number;
    miscellaneous: Misc[];
    tax: number;
    tip: number;
    total: number;
    store: string;
    date: string;
    classification: string;
  };
};

export interface ReceiptSummary {
  id: string;
  createdAt: string | null;
  store: string | null;
  total: number | null;
}

export type GetAllReceiptsResponse = {
  receipts: ReceiptSummary[];
};
