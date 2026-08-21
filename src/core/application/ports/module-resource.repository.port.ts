import { ModuleResource } from '../../domain/entities/module-resource.entity';

export interface IModuleResourceRepository {
  findByModuleId(moduleId: string): Promise<ModuleResource[]>;
  findById(id: string): Promise<ModuleResource | null>;
  save(resource: ModuleResource): Promise<void>;
  delete(id: string): Promise<void>;
}
