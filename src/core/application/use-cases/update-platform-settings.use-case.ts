import { IPlatformSettingsRepository } from '../ports/platform-settings.repository.port';
import { IUserRepository } from '../ports/user.repository.port';
import { PlatformSettings } from '../../domain/entities/platform-settings.entity';
import { UnauthorizedError } from '../../domain/errors/domain-errors';

export interface UpdatePlatformSettingsInput {
  adminUserId: string;
  platformName?: string;
  tagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  bannerUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export class UpdatePlatformSettingsUseCase {
  constructor(
    private readonly settingsRepository: IPlatformSettingsRepository,
    private readonly userRepository: IUserRepository
  ) {}

  public async execute(input: UpdatePlatformSettingsInput): Promise<PlatformSettings> {
    // 1. Validar permisos de Administrador
    const admin = await this.userRepository.findById(input.adminUserId);
    if (!admin || !admin.isAdmin()) {
      throw new UnauthorizedError('Solo los administradores pueden personalizar la marca y apariencia de la plataforma.');
    }

    // 2. Obtener configuración actual y actualizar
    const current = await this.settingsRepository.getSettings();
    current.update({
      platformName: input.platformName,
      tagline: input.tagline,
      logoUrl: input.logoUrl,
      faviconUrl: input.faviconUrl,
      bannerUrl: input.bannerUrl,
      primaryColor: input.primaryColor,
      secondaryColor: input.secondaryColor,
    });

    await this.settingsRepository.saveSettings(current);
    return current;
  }
}
