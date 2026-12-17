import type { TentConfig, TentSize } from '../types';

const BASE_PRICES: Record<TentSize, number> = {
  '5x5': 299,
  '6.5x6.5': 399,
  '8x8': 499,
};

const CUSTOM_TEXT_FEE = 45;
const LOGO_PRINT_FEE = 75;

export interface PriceBreakdown {
  basePrice: number;
  textFee: number;
  logoFee: number;
  total: number;
}

export function calculateTentPrice(config: TentConfig): PriceBreakdown {
  const basePrice = BASE_PRICES[config.size];
  const textFee = config.customText.trim() ? CUSTOM_TEXT_FEE : 0;
  const logoFee = config.logoDataUrl ? LOGO_PRINT_FEE : 0;

  return {
    basePrice,
    textFee,
    logoFee,
    total: basePrice + textFee + logoFee,
  };
}

export function buildShopifyCartPayload(config: TentConfig, pricing: PriceBreakdown) {
  return {
    items: [
      {
        id: `canopy-tent-${config.size}`,
        quantity: 1,
        price: pricing.total,
        properties: {
          Size: config.size,
          'Canopy Color': config.canopyColor,
          'Trim Color': config.trimColor,
          'Frame Color': config.frameColor,
          'Custom Text': config.customText.trim() || 'None',
          'Text Color': config.textColor,
          'Text Position (%)': `${config.textY}%`,
          'Has Logo': config.logoDataUrl ? 'Yes' : 'No',
          Total: `$${pricing.total}`,
        },
      },
    ],
  };
}