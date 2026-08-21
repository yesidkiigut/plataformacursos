export interface PlatformSettingsProps {
  id: string;
  platformName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  bannerUrl: string;
  primaryColor: string;
  secondaryColor: string;
  updatedAt: Date;
}

export class PlatformSettings {
  private props: PlatformSettingsProps;

  constructor(props: PlatformSettingsProps) {
    this.props = props;
  }

  public static createDefault(): PlatformSettings {
    return new PlatformSettings({
      id: 'default',
      platformName: 'DevAcademy',
      tagline: 'Plataforma de Desarrollo y Arquitectura de Software',
      logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
      faviconUrl: '/favicon.svg',
      bannerUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80',
      primaryColor: '#3b82f6',
      secondaryColor: '#10b981',
      updatedAt: new Date(),
    });
  }

  get id(): string { return this.props.id; }
  get platformName(): string { return this.props.platformName; }
  get tagline(): string { return this.props.tagline; }
  get logoUrl(): string { return this.props.logoUrl; }
  get faviconUrl(): string { return this.props.faviconUrl; }
  get bannerUrl(): string { return this.props.bannerUrl; }
  get primaryColor(): string { return this.props.primaryColor; }
  get secondaryColor(): string { return this.props.secondaryColor; }
  get updatedAt(): Date { return this.props.updatedAt; }

  public update(data: Partial<Omit<PlatformSettingsProps, 'id' | 'updatedAt'>>): void {
    if (data.platformName !== undefined) this.props.platformName = data.platformName.trim();
    if (data.tagline !== undefined) this.props.tagline = data.tagline.trim();
    if (data.logoUrl !== undefined) this.props.logoUrl = data.logoUrl.trim();
    if (data.faviconUrl !== undefined) this.props.faviconUrl = data.faviconUrl.trim();
    if (data.bannerUrl !== undefined) this.props.bannerUrl = data.bannerUrl.trim();
    if (data.primaryColor !== undefined) this.props.primaryColor = data.primaryColor.trim();
    if (data.secondaryColor !== undefined) this.props.secondaryColor = data.secondaryColor.trim();
    this.props.updatedAt = new Date();
  }

  public toJSON() {
    return { ...this.props };
  }
}
