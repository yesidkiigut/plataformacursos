import { UserRole } from '../enums/user-role.enum';
import { UserStatus } from '../enums/user-status.enum';
import { InvalidOperationError } from '../errors/domain-errors';

export interface UserProperties {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private props: UserProperties;

  constructor(props: UserProperties) {
    this.props = { ...props };
  }

  public static create(
    data: Omit<UserProperties, 'id' | 'role' | 'status' | 'createdAt' | 'updatedAt'>,
    id: string
  ): User {
    const now = new Date();
    return new User({
      id,
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      fullName: data.fullName.trim(),
      role: UserRole.USER,
      status: UserStatus.PENDING_APPROVAL,
      createdAt: now,
      updatedAt: now,
    });
  }

  public get id(): string {
    return this.props.id;
  }

  public get email(): string {
    return this.props.email;
  }

  public get passwordHash(): string {
    return this.props.passwordHash;
  }

  public get fullName(): string {
    return this.props.fullName;
  }

  public get role(): UserRole {
    return this.props.role;
  }

  public get status(): UserStatus {
    return this.props.status;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public activate(): void {
    if (this.props.status === UserStatus.ACTIVE) {
      throw new InvalidOperationError('El usuario ya se encuentra activo.');
    }
    this.props.status = UserStatus.ACTIVE;
    this.props.updatedAt = new Date();
  }

  public block(): void {
    this.props.status = UserStatus.BLOCKED;
    this.props.updatedAt = new Date();
  }

  public isActive(): boolean {
    return this.props.status === UserStatus.ACTIVE;
  }

  public isPendingApproval(): boolean {
    return this.props.status === UserStatus.PENDING_APPROVAL;
  }

  public isAdmin(): boolean {
    return this.props.role === UserRole.ADMIN;
  }

  public toJSON(): Omit<UserProperties, 'passwordHash'> {
    return {
      id: this.props.id,
      email: this.props.email,
      fullName: this.props.fullName,
      role: this.props.role,
      status: this.props.status,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
