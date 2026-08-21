export type FileResourceType = 'pdf' | 'word' | 'zip' | 'link' | 'code';

export interface ModuleResourceProps {
  id: string;
  moduleId: string;
  title: string;
  fileUrl: string;
  fileType: FileResourceType;
  fileSizeBytes?: number | null;
  createdAt: Date;
}

export class ModuleResource {
  private readonly props: ModuleResourceProps;

  constructor(props: ModuleResourceProps) {
    this.props = props;
  }

  public static create(
    data: {
      moduleId: string;
      title: string;
      fileUrl: string;
      fileType?: FileResourceType;
      fileSizeBytes?: number | null;
    },
    id: string
  ): ModuleResource {
    return new ModuleResource({
      id,
      moduleId: data.moduleId,
      title: data.title.trim(),
      fileUrl: data.fileUrl.trim(),
      fileType: data.fileType || 'pdf',
      fileSizeBytes: data.fileSizeBytes || null,
      createdAt: new Date(),
    });
  }

  get id(): string { return this.props.id; }
  get moduleId(): string { return this.props.moduleId; }
  get title(): string { return this.props.title; }
  get fileUrl(): string { return this.props.fileUrl; }
  get fileType(): FileResourceType { return this.props.fileType; }
  get fileSizeBytes(): number | null | undefined { return this.props.fileSizeBytes; }
  get createdAt(): Date { return this.props.createdAt; }

  public toJSON() {
    return { ...this.props };
  }
}
