import { Module } from '../../domain/entities/module.entity';

export interface IModuleRepository {
  findByCourseId(courseId: string): Promise<Module[]>;
  findById(id: string): Promise<Module | null>;
  save(module: Module): Promise<void>;
  update(module: Module): Promise<void>;
  delete(id: string): Promise<void>;
}
