import { AspectRatioId } from '../config/ratios';
import { FontPresetId } from '../config/templates';

export interface CardSettings {
  templateId: string;
  ratioId: AspectRatioId;
  fontPreset: FontPresetId;
  fontScale: number; // 0.85 to 1.25
  paddingScale: number; // 0.8 to 1.3
  showPageNumbers: boolean;
  showHeaderBadge: boolean;
  headerBadgeText: string;
  grainOverlay: boolean;
  customOuterBg: string; // '' means use template default
  hideWatermark: boolean; // Pro only
  creatorName: string; // Pro only
  creatorHandle: string; // Pro only
  creatorAvatar: string; // Pro only (data URL)
}
