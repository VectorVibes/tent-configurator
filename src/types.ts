export type TentSize = '5x5' | '6.5x6.5' | '8x8';

export interface TentConfig {
  size: TentSize;
  canopyColor: string;
  trimColor: string;
  frameColor: string;
  customText: string;
  textColor: string;
  textY: number; // vertical position percentage (20 to 80)
  logoDataUrl: string | null;
}

export const TENT_MODELS: Record<TentSize, string> = {
  '5x5': '/glb/Tent_5_5.glb',
  '6.5x6.5': '/glb/Tent%206.5_6.5.glb',
  '8x8': '/glb/Tent_8_8.glb',
};

export const DEFAULT_CONFIG: TentConfig = {
  size: '5x5',
  canopyColor: '#f59e0b',
  trimColor: '#1f2937',
  frameColor: '#4b5563',
  customText: '',
  textColor: '#ffffff',
  textY: 55,
  logoDataUrl: null,
};