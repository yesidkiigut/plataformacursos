export interface ModuleProperties {
  id: string;
  courseId: string;
  title: string;
  order: number;
}

export class Module {
  private props: ModuleProperties;

  constructor(props: ModuleProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<ModuleProperties, 'id'>,
    id: string
  ): Module {
    return new Module({
      id,
      courseId: data.courseId,
      title: data.title.trim(),
      order: data.order,
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get courseId(): string {
    return this.props.courseId;
  }

  public get title(): string {
    return this.props.title;
  }

  public get order(): number {
    return this.props.order;
  }

  public toJSON(): ModuleProperties {
    return { ...this.props };
  }
}
