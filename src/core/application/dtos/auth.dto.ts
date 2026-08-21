import { UserRole } from '../../domain/enums/user-role.enum';
import { UserStatus } from '../../domain/enums/user-status.enum';

export interface RegisterUserInput {
  email: string;
  password: string;
  fullName: string;
  ipAddress?: string;
}

export interface RegisterUserOutput {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  message: string;
}

export interface AuthenticateUserInput {
  email: string;
  password: string;
  ipAddress?: string;
}

export interface AuthenticateUserOutput {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    status: UserStatus;
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface ManualApproveUserInput {
  adminUserId: string;
  targetUserId: string;
  reason?: string;
  ipAddress?: string;
}

export interface ManualApproveUserOutput {
  targetUserId: string;
  previousStatus: UserStatus;
  newStatus: UserStatus;
  approvedAt: Date;
  approvedBy: string;
}
