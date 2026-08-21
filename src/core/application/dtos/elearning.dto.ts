import { UserRole } from '../../domain/enums/user-role.enum';
import { UserStatus } from '../../domain/enums/user-status.enum';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';
import { FileResourceType } from '../../domain/entities/module-resource.entity';

// 1. Register DTOs
export interface RegisterPendingUserInput {
  email: string;
  password: string;
  fullName: string;
  documentType?: string | null;
  documentNumber?: string | null;
  phone?: string | null;
  address?: string | null;
  referenceNumber: string;
  amount: number;
  receiptUrl?: string | null;
  ipAddress?: string;
}

export interface RegisterPendingUserOutput {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    status: UserStatus;
    createdAt: Date;
  };
  payment: {
    id: string;
    referenceNumber: string;
    amount: number;
    status: PaymentStatus;
    receiptUrl?: string | null;
    createdAt: Date;
  };
  message: string;
}

// 2. Manual Approve DTOs
export interface ManualApproveUserInput {
  adminUserId: string;
  targetUserId: string;
  paymentId?: string;
  reason?: string;
  ipAddress?: string;
}

export interface ManualApproveUserOutput {
  userId: string;
  userEmail: string;
  newStatus: UserStatus;
  paymentId?: string;
  paymentStatus?: PaymentStatus;
  approvedAt: Date;
  approvedBy: string;
}

// 3. Course DTOs
export interface CreateCourseInput {
  adminUserId: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  isPublished?: boolean;
}

export interface CreateCourseOutput {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  isPublished: boolean;
  createdAt: Date;
}

// 4. Module & Lessons DTOs
export interface LessonInputItem {
  title: string;
  slug: string;
  videoUrl: string;
  durationSeconds: number;
  order: number;
  isFreePreview?: boolean;
}

export interface ResourceInputItem {
  title: string;
  fileUrl: string;
  fileType: FileResourceType;
  fileSizeBytes?: number | null;
}

export interface CreateModuleAndLessonsInput {
  adminUserId: string;
  courseId: string;
  moduleTitle: string;
  moduleOrder: number;
  lessons: LessonInputItem[];
  resources?: ResourceInputItem[];
}

export interface CreateModuleAndLessonsOutput {
  moduleId: string;
  moduleTitle: string;
  moduleOrder: number;
  lessonsCount: number;
  resourcesCount: number;
  lessons: {
    id: string;
    title: string;
    slug: string;
    order: number;
    isFreePreview: boolean;
  }[];
  resources: {
    id: string;
    title: string;
    fileUrl: string;
    fileType: FileResourceType;
  }[];
}

// 5. Lesson Playback Gating DTOs
export interface GetLessonPlaybackInput {
  courseSlug: string;
  lessonSlug: string;
  userId?: string | null;
}

export interface GetLessonPlaybackOutput {
  id: string;
  title: string;
  slug: string;
  videoUrl: string;
  durationSeconds: number;
  isFreePreview: boolean;
  course: {
    id: string;
    title: string;
    slug: string;
  };
  module: {
    id: string;
    title: string;
  };
  moduleResources?: {
    id: string;
    title: string;
    fileUrl: string;
    fileType: FileResourceType;
  }[];
  userProgress?: {
    completed: boolean;
    lastWatchedSeconds: number;
  } | null;
}
