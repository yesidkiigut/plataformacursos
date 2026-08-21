export interface UserProgressProperties {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  lastWatchedSeconds: number;
  updatedAt: Date;
}

export class UserProgress {
  private props: UserProgressProperties;

  constructor(props: UserProgressProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<UserProgressProperties, 'id' | 'updatedAt'>,
    id: string
  ): UserProgress {
    return new UserProgress({
      id,
      userId: data.userId,
      lessonId: data.lessonId,
      completed: data.completed ?? false,
      lastWatchedSeconds: data.lastWatchedSeconds || 0,
      updatedAt: new Date(),
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get userId(): string {
    return this.props.userId;
  }

  public get lessonId(): string {
    return this.props.lessonId;
  }

  public get completed(): boolean {
    return this.props.completed;
  }

  public get lastWatchedSeconds(): number {
    return this.props.lastWatchedSeconds;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public updateProgress(seconds: number, markCompleted?: boolean): void {
    this.props.lastWatchedSeconds = seconds;
    if (markCompleted !== undefined) {
      this.props.completed = markCompleted;
    }
    this.props.updatedAt = new Date();
  }

  public toJSON(): UserProgressProperties {
    return { ...this.props };
  }
}
