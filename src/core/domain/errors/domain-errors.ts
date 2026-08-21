export abstract class DomainError extends Error {
  public abstract readonly statusCode: number;
  public abstract readonly errorCode: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UserAlreadyExistsError extends DomainError {
  public readonly statusCode = 409;
  public readonly errorCode = 'USER_ALREADY_EXISTS';

  constructor(email: string) {
    super(`El usuario con email ${email} ya se encuentra registrado.`);
  }
}

export class UserNotFoundError extends DomainError {
  public readonly statusCode = 404;
  public readonly errorCode = 'USER_NOT_FOUND';

  constructor(identifier: string) {
    super(`Usuario no encontrado: ${identifier}`);
  }
}

export class InvalidCredentialsError extends DomainError {
  public readonly statusCode = 401;
  public readonly errorCode = 'INVALID_CREDENTIALS';

  constructor() {
    super('Credenciales de acceso inválidas.');
  }
}

export class UnauthorizedError extends DomainError {
  public readonly statusCode = 403;
  public readonly errorCode = 'FORBIDDEN_OPERATION';

  constructor(message: string = 'No tienes permisos suficientes para realizar esta acción.') {
    super(message);
  }
}

export class UserNotActiveError extends DomainError {
  public readonly statusCode = 403;
  public readonly errorCode = 'USER_NOT_ACTIVE';

  constructor(status: string) {
    super(`Tu cuenta se encuentra en estado '${status}'. Requiere activación manual por un Administrador.`);
  }
}

export class InvalidOperationError extends DomainError {
  public readonly statusCode = 400;
  public readonly errorCode = 'INVALID_OPERATION';

  constructor(message: string) {
    super(message);
  }
}
