import { eq } from 'drizzle-orm';
import { IPlatformSettingsRepository } from '../../../core/application/ports/platform-settings.repository.port';
import { PlatformSettings } from '../../../core/domain/entities/platform-settings.entity';
import { platformSettingsTable, PlatformSettingsDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';

export class DrizzlePlatformSettingsRepository implements IPlatformSettingsRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: PlatformSettingsDbRow): PlatformSettings {
    return new PlatformSettings({
      id: row.id,
      platformName: row.platformName,
      tagline: row.tagline,
      logoUrl: row.logoUrl,
      faviconUrl: row.faviconUrl,
      bannerUrl: row.bannerUrl,
      primaryColor: row.primaryColor,
      secondaryColor: row.secondaryColor,
      updatedAt: row.updatedAt,
    });
  }

  public async getSettings(): Promise<PlatformSettings> {
    try {
      const rows = await this.db
        .select()
        .from(platformSettingsTable)
        .where(eq(platformSettingsTable.id, 'default'))
        .limit(1);

      if (!rows || rows.length === 0) {
        const defaultSettings = PlatformSettings.createDefault();
        try {
          await this.saveSettings(defaultSettings);
        } catch {
          // Non-blocking if table is being synced
        }
        return defaultSettings;
      }
      return this.mapToDomain(rows[0]);
    } catch (error) {
      console.warn('[PlatformSettings] Advertencia al leer platform_settings, retornando configuración por defecto:', error);
      return PlatformSettings.createDefault();
    }
  }

  public async saveSettings(settings: PlatformSettings): Promise<void> {
    await this.db
      .insert(platformSettingsTable)
      .values({
        id: settings.id,
        platformName: settings.platformName,
        tagline: settings.tagline,
        logoUrl: settings.logoUrl,
        faviconUrl: settings.faviconUrl,
        bannerUrl: settings.bannerUrl,
        primaryColor: settings.primaryColor,
        secondaryColor: settings.secondaryColor,
        updatedAt: settings.updatedAt,
      })
      .onConflictDoUpdate({
        target: platformSettingsTable.id,
        set: {
          platformName: settings.platformName,
          tagline: settings.tagline,
          logoUrl: settings.logoUrl,
          faviconUrl: settings.faviconUrl,
          bannerUrl: settings.bannerUrl,
          primaryColor: settings.primaryColor,
          secondaryColor: settings.secondaryColor,
          updatedAt: settings.updatedAt,
        },
      });
  }
}
