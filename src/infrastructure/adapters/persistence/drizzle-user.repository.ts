import { eq, desc } from 'drizzle-orm';
import { IUserRepository } from '../../../core/application/ports/user.repository.port';
import { User } from '../../../core/domain/entities/user.entity';
import { usersTable, UserDbRow } from '../../db/schema';
import { AppDatabase } from '../../db/client';
import { UserStatus } from '../../../core/domain/enums/user-status.enum';

export class DrizzleUserRepository implements IUserRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapToDomain(row: UserDbRow): User {
    return new User({
      id: row.id,
      email: row.email,
      passwordHash: row.passwordHash,
      fullName: row.fullName,
      documentType: row.documentType,
      documentNumber: row.documentNumber,
      phone: row.phone,
      address: row.address,
      role: row.role,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  public async findById(id: string): Promise<User | null> {
    const rows = await this.db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async findByEmail(email: string): Promise<User | null> {
    const rows = await this.db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim())).limit(1);
    if (!rows || rows.length === 0) return null;
    return this.mapToDomain(rows[0]);
  }

  public async existsByEmail(email: string): Promise<boolean> {
    const rows = await this.db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim())).limit(1);
    return rows.length > 0;
  }

  public async findPendingUsers(): Promise<User[]> {
    const rows = await this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.status, UserStatus.PENDING_APPROVAL))
      .orderBy(desc(usersTable.createdAt));
    return rows.map((r) => this.mapToDomain(r));
  }

  public async save(user: User): Promise<void> {
    await this.db.insert(usersTable).values({
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      fullName: user.fullName,
      documentType: user.documentType || null,
      documentNumber: user.documentNumber || null,
      phone: user.phone || null,
      address: user.address || null,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  }

  public async update(user: User): Promise<void> {
    await this.db
      .update(usersTable)
      .set({
        email: user.email,
        passwordHash: user.passwordHash,
        fullName: user.fullName,
        documentType: user.documentType || null,
        documentNumber: user.documentNumber || null,
        phone: user.phone || null,
        address: user.address || null,
        role: user.role,
        status: user.status,
        updatedAt: user.updatedAt,
      })
      .where(eq(usersTable.id, user.id));
  }
}
