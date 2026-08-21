export interface ExclusiveContentProperties {
  id: string;
  title: string;
  body: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class ExclusiveContent {
  private props: ExclusiveContentProperties;

  constructor(props: ExclusiveContentProperties) {
    this.props = { ...props };
  }

  public get id(): string {
    return this.props.id;
  }

  public get title(): string {
    return this.props.title;
  }

  public get body(): string {
    return this.props.body;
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

  public toJSON(): ExclusiveContentProperties {
    return { ...this.props };
  }
}
