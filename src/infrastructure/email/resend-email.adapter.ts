import { Resend } from 'resend';
import { IEmailService, SendEmailPayload } from '../../core/application/ports/email.service.port';

export class ResendEmailAdapter implements IEmailService {
  private resend: Resend;
  private fromEmail: string;

  constructor(apiKey?: string, fromEmail?: string) {
    const key = apiKey || process.env.RESEND_API_KEY || 're_mock_key';
    this.resend = new Resend(key);
    this.fromEmail = fromEmail || process.env.EMAIL_FROM || 'onboarding@resend.dev';
  }

  public async sendPendingApprovalNotification(payload: SendEmailPayload): Promise<void> {
    await this.resend.emails.send({
      from: this.fromEmail,
      to: payload.to,
      subject: 'Tu registro ha sido recibido - Cuenta Pendiente de Aprobación',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #1a1a1a;">¡Hola ${payload.fullName}!</h2>
          <p style="color: #4a4a4a; line-height: 1.6;">
            Tu cuenta ha sido creada exitosamente en nuestra plataforma.
          </p>
          <div style="background-color: #fff3cd; color: #856404; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <strong>Estado actual: PENDIENTE DE APROBACIÓN</strong><br/>
            Un administrador revisará tu comprobante de pago manualmente para activar tu acceso al contenido exclusivo.
          </div>
          <p style="color: #666; font-size: 14px;">
            Te notificaremos por este mismo medio tan pronto como tu cuenta sea activada.
          </p>
        </div>
      `,
    });
  }

  public async sendAccountActivatedNotification(payload: SendEmailPayload): Promise<void> {
    await this.resend.emails.send({
      from: this.fromEmail,
      to: payload.to,
      subject: '¡Cuenta Activada! Bienvenido al contenido exclusivo',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #2e7d32;">¡Tu cuenta ya está ACTIVA, ${payload.fullName}!</h2>
          <p style="color: #4a4a4a; line-height: 1.6;">
            Tu pago y registro han sido verificados y aprobados con éxito por nuestro equipo administrativo.
          </p>
          <div style="background-color: #d4edda; color: #155724; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <strong>Acceso Concedido</strong><br/>
            Ya puedes acceder a todos los contenidos, módulos y beneficios exclusivos.
          </div>
          <p style="text-align: center; margin-top: 30px;">
            <a href="${process.env.APP_URL || 'http://localhost:3000'}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Entrar a la Plataforma
            </a>
          </p>
        </div>
      `,
    });
  }
}
