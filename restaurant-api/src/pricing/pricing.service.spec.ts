import { Test, TestingModule } from '@nestjs/testing';
import { PricingService } from './pricing.service';

describe('PricingService', () => {
  let service: PricingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PricingService],
    }).compile();

    service = module.get<PricingService>(PricingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculatePricing', () => {
    it('should calculate pricing with service fee and tax', () => {
      // Subtotal: $10.00 (1000 cents)
      const result = service.calculatePricing(1000);

      // Service fee: 10% of 1000 = 100 cents
      expect(result.serviceFeeCents).toBe(100);

      // Tax: 8% of (1000 + 100) = 8% of 1100 = 88 cents
      expect(result.taxCents).toBe(88);

      // Total: 1000 + 100 + 88 = 1188 cents
      expect(result.totalCents).toBe(1188);
      expect(result.subtotalCents).toBe(1000);
    });

    it('should round service fee correctly', () => {
      // Subtotal: $12.99 (1299 cents)
      const result = service.calculatePricing(1299);

      // Service fee: 10% of 1299 = 129.9 -> rounds to 130 cents
      expect(result.serviceFeeCents).toBe(130);

      // Tax: 8% of (1299 + 130) = 8% of 1429 = 114.32 -> rounds to 114 cents
      expect(result.taxCents).toBe(114);

      // Total: 1299 + 130 + 114 = 1543 cents
      expect(result.totalCents).toBe(1543);
    });

    it('should handle zero subtotal', () => {
      const result = service.calculatePricing(0);

      expect(result.subtotalCents).toBe(0);
      expect(result.serviceFeeCents).toBe(0);
      expect(result.taxCents).toBe(0);
      expect(result.totalCents).toBe(0);
    });

    it('should handle negative values as zero', () => {
      const result = service.calculatePricing(-100);

      expect(result.subtotalCents).toBe(0);
      expect(result.serviceFeeCents).toBe(0);
      expect(result.taxCents).toBe(0);
      expect(result.totalCents).toBe(0);
    });

    it('should floor decimal subtotals to integer cents', () => {
      // Pass a decimal value (should be floored)
      const result = service.calculatePricing(1299.99);

      expect(result.subtotalCents).toBe(1299);
      expect(result.serviceFeeCents).toBe(130);
      expect(result.taxCents).toBe(114);
      expect(result.totalCents).toBe(1543);
    });

    it('should calculate pricing for large amounts', () => {
      // Subtotal: $100.00 (10000 cents)
      const result = service.calculatePricing(10000);

      // Service fee: 10% of 10000 = 1000 cents
      expect(result.serviceFeeCents).toBe(1000);

      // Tax: 8% of 11000 = 880 cents
      expect(result.taxCents).toBe(880);

      // Total: 10000 + 1000 + 880 = 11880 cents
      expect(result.totalCents).toBe(11880);
    });
  });

  describe('validateMonetaryValues', () => {
    it('should return true for valid integer cents', () => {
      expect(service.validateMonetaryValues(100, 200, 300)).toBe(true);
      expect(service.validateMonetaryValues(0)).toBe(true);
      expect(service.validateMonetaryValues(1299)).toBe(true);
    });

    it('should return false for decimal values', () => {
      expect(service.validateMonetaryValues(12.99)).toBe(false);
      expect(service.validateMonetaryValues(100, 12.50, 300)).toBe(false);
    });

    it('should return false for negative values', () => {
      expect(service.validateMonetaryValues(-100)).toBe(false);
      expect(service.validateMonetaryValues(100, -50)).toBe(false);
    });

    it('should return false for non-numeric values', () => {
      expect(service.validateMonetaryValues(NaN)).toBe(false);
      expect(service.validateMonetaryValues(Infinity)).toBe(false);
    });
  });
});
