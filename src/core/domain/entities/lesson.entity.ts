export interface LessonProperties {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  videoUrl: string;
  durationSeconds: number;
  order: number;
  isFreePreview: boolean;
}

export class Lesson {
  private props: LessonProperties;

  constructor(props: LessonProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<LessonProperties, 'id'>,
    id: string
  ): Lesson {
    return new Lesson({
      id,
      moduleId: data.moduleId,
      title: data.title.trim(),
      slug: data.slug.toLowerCase().trim(),
      videoUrl: data.videoUrl.trim(),
      durationSeconds: data.durationSeconds || 0,
      order: data.order,
      isFreePreview: data.isFreePreview ?? false,
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get moduleId(): string {
    return this.props.moduleId;
  }

  public get title(): string {
    return this.props.title;
  }

  public get slug(): string {
    return this.props.slug;
  }

  public get videoUrl(): string {
    return this.props.videoUrl;
  }

  public get durationSeconds(): number {
    return this.props.durationSeconds;
  }

  public get order(): number {
    return this.props.order;
  }

  public get isFreePreview(): boolean {
    return this.props.isFreePreview;
  }

  public toJSON(): LessonProperties {
    return { ...this.props };
  }
}
