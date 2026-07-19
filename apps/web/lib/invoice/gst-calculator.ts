export const GST_RATE = 0.18;
export const GST_RATE_PERCENT = 18;
export const CGST_RATE = 0.09;
export const SGST_RATE = 0.09;

export interface GSTBreakdown {
  subtotalPaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  gstTotalPaise: number;
  totalPaise: number;
  isInterstate: boolean;
}

export function calculateGST(
  subtotalPaise: number,
  billingState: string,
  shippingPaise: number = 0
): GSTBreakdown {
  const gstAmount = Math.round(subtotalPaise * GST_RATE);
  const isInterstate = billingState.toUpperCase() !== 'TAMIL NADU';

  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  if (isInterstate) {
    igstPaise = gstAmount;
  } else {
    cgstPaise = Math.round(gstAmount / 2);
    sgstPaise = gstAmount - cgstPaise;
  }

  const totalPaise = subtotalPaise + shippingPaise;

  return {
    subtotalPaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    gstTotalPaise: gstAmount,
    totalPaise,
    isInterstate,
  };
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `SR-INV-${year}${month}-${random}`;
}

export function formatPaise(amount: number): string {
  return `\u20B9${(amount / 100).toFixed(2)}`;
}

export function formatPaiseWhole(amount: number): string {
  return `\u20B9${(amount / 100).toFixed(0)}`;
}
