import { ExclusiveContent } from '../../domain/entities/content.entity';

export interface IContentRepository {
  findAllPublished(): Promise<ExclusiveContent[]>;
  findById(id: string): Promise<ExclusiveContent | null>;
  save(content: ExclusiveContent): Promise<void>;
}
