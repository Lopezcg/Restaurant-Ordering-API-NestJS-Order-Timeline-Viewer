import { Injectable } from '@nestjs/common';

export interface PricingResult {
  subtotalCents: number;
  serviceFeeCents: number;
  taxCents: number;
  totalCents: number;
}

@Injectable()
export class PricingService {
  private readonly TAX_RATE = 0.08; // 8% tax
  private readonly SERVICE_FEE_RATE = 0.10; // 10% service fee

  /**
   * Calculate server-side pricing (authoritative)
   * Client-provided totals are NEVER trusted
   */
  calculatePricing(subtotalCents: number): PricingResult {
    // Ensure subtotal is a positive integer
    const validSubtotal = Math.max(0, Math.floor(subtotalCents));

    // Calculate service fee (10% of subtotal, rounded)
    const serviceFeeCents = Math.round(validSubtotal * this.SERVICE_FEE_RATE);

    // Calculate tax (8% of subtotal + service fee, rounded)
    const taxableCents = validSubtotal + serviceFeeCents;
    const taxCents = Math.round(taxableCents * this.TAX_RATE);

    // Calculate total
    const totalCents = validSubtotal + serviceFeeCents + taxCents;

    return {
      subtotalCents: validSubtotal,
      serviceFeeCents,
      taxCents,
      totalCents,
    };
  }

  /**
   * Validate that all monetary values are in integer cents
   */
  validateMonetaryValues(...values: number[]): boolean {
    return values.every(value => 
      Number.isInteger(value) && value >= 0
    );
  }
}
