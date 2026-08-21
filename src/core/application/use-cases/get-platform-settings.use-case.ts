import { IPlatformSettingsRepository } from '../ports/platform-settings.repository.port';
import { PlatformSettings } from '../../domain/entities/platform-settings.entity';

export class GetPlatformSettingsUseCase {
  constructor(private readonly settingsRepository: IPlatformSettingsRepository) {}

  public async execute(): Promise<PlatformSettings> {
    return this.settingsRepository.getSettings();
  }
}
