export interface CourseProperties {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Course {
  private props: CourseProperties;

  constructor(props: CourseProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<CourseProperties, 'id' | 'createdAt' | 'updatedAt'>,
    id: string
  ): Course {
    const now = new Date();
    return new Course({
      id,
      title: data.title.trim(),
      slug: data.slug.toLowerCase().trim(),
      description: data.description.trim(),
      thumbnailUrl: data.thumbnailUrl.trim(),
      isPublished: data.isPublished ?? false,
      createdAt: now,
      updatedAt: now,
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get title(): string {
    return this.props.title;
  }

  public get slug(): string {
    return this.props.slug;
  }

  public get description(): string {
    return this.props.description;
  }

  public get thumbnailUrl(): string {
    return this.props.thumbnailUrl;
  }

  public get isPublished(): boolean {
    return this.props.isPublished;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public updateDetails(data: {
    title?: string;
    slug?: string;
    description?: string;
    thumbnailUrl?: string;
    isPublished?: boolean;
  }): void {
    if (data.title !== undefined) this.props.title = data.title.trim();
    if (data.slug !== undefined) this.props.slug = data.slug.toLowerCase().trim();
    if (data.description !== undefined) this.props.description = data.description.trim();
    if (data.thumbnailUrl !== undefined) this.props.thumbnailUrl = data.thumbnailUrl.trim();
    if (data.isPublished !== undefined) this.props.isPublished = data.isPublished;
    this.props.updatedAt = new Date();
  }

  public publish(): void {
    this.props.isPublished = true;
    this.props.updatedAt = new Date();
  }

  public unpublish(): void {
    this.props.isPublished = false;
    this.props.updatedAt = new Date();
  }

  public toJSON(): CourseProperties {
    return { ...this.props };
  }
}
