import { PlatformSettings } from '../../domain/entities/platform-settings.entity';

export interface IPlatformSettingsRepository {
  getSettings(): Promise<PlatformSettings>;
  saveSettings(settings: PlatformSettings): Promise<void>;
}
