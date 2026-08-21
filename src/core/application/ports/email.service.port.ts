export interface SendEmailPayload {
  to: string;
  fullName: string;
}

export interface IEmailService {
  /**
   * Envia correo informativo tras el registro, indicando que la cuenta está en espera de aprobación.
   */
  sendPendingApprovalNotification(payload: SendEmailPayload): Promise<void>;

  /**
   * Envia correo transaccional de bienvenida y activación exitosa por parte del administrador.
   */
  sendAccountActivatedNotification(payload: SendEmailPayload): Promise<void>;
}
