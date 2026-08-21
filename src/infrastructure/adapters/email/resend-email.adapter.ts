import { Resend } from 'resend';
import { IEmailService, SendEmailPayload } from '../../../core/application/ports/email.service.port';

export class ResendEmailAdapter implements IEmailService {
  private resend: Resend;
  private fromEmail: string;
  private appUrl: string;

  constructor(apiKey?: string, fromEmail?: string, appUrl?: string) {
    const key = apiKey || process.env.RESEND_API_KEY || 're_mock_key';
    this.resend = new Resend(key);
    this.fromEmail = fromEmail || process.env.EMAIL_FROM || 'Academia E-Learning <onboarding@resend.dev>';
    this.appUrl = appUrl || process.env.APP_URL || 'http://localhost:3000';
  }

  /**
   * Correo Transaccional 1: Notificación inicial de Registro y Pago en Revisión
   */
  public async sendPendingApprovalNotification(payload: SendEmailPayload): Promise<void> {
    const htmlTemplate = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registro Recibido - Academia E-Learning</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; margin: 0; padding: 40px 20px; color: #e2e8f0;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 32px 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Academia Online</h1>
            <p style="color: #bfdbfe; margin: 6px 0 0 0; font-size: 14px;">Plataforma de Desarrollo y Arquitectura de Software</p>
          </div>

          <!-- Body -->
          <div style="padding: 32px 24px;">
            <h2 style="color: #f8fafc; font-size: 20px; margin-top: 0;">¡Hola ${payload.fullName}!</h2>
            <p style="color: #94a3b8; font-size: 15px; line-height: 1.6;">
              Hemos recibido tu registro exitosamente. Tu cuenta se encuentra actualmente en estado de <strong>revisión manual de pago</strong> por parte del equipo administrativo.
            </p>

            <div style="background-color: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 12px; padding: 18px; margin: 24px 0;">
              <div style="color: #f59e0b; font-weight: 700; font-size: 14px; margin-bottom: 4px;">ESTADO: PENDIENTE DE VALIDACIÓN</div>
              <p style="color: #cbd5e1; font-size: 13px; margin: 0; line-height: 1.5;">
                Un administrador revisará tu comprobante de pago. Tan pronto como sea aprobado, recibirás un correo de confirmación y se desbloquearán todos los cursos VIP.
              </p>
            </div>

            <p style="color: #94a3b8; font-size: 13px; line-height: 1.5;">
              Mientras tanto, puedes explorar las lecciones marcadas como <em>Clases Gratuitas</em> en nuestro catálogo.
            </p>

            <div style="text-align: center; margin-top: 32px;">
              <a href="${this.appUrl}/courses" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 10px;">
                Explorar Clases Gratuitas
              </a>
            </div>
          </div>

          <!-- Footer -->
          <div style="background-color: #090d16; border-top: 1px solid #1e293b; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b;">
            © ${new Date().getFullYear()} Academia E-Learning • Arquitectura Hexagonal Segura
          </div>
        </div>
      </body>
      </html>
    `;

    await this.resend.emails.send({
      from: this.fromEmail,
      to: payload.to,
      subject: 'Tu registro ha sido recibido - Verificación de Pago en Proceso',
      html: htmlTemplate,
    });
  }

  /**
   * Correo Transaccional 2: Pago Aprobado y Cuenta Activada
   */
  public async sendAccountActivatedNotification(payload: SendEmailPayload): Promise<void> {
    const htmlTemplate = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>¡Pago Aprobado y Cuenta Activada! - Academia E-Learning</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; margin: 0; padding: 40px 20px; color: #e2e8f0;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          <!-- Header con Gradiente Esmeralda -->
          <div style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 32px 24px; text-align: center;">
            <div style="display: inline-block; background-color: rgba(255,255,255,0.2); padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: 800; color: #ffffff; margin-bottom: 8px;">
              ACCESO VIP ACTIVADO
            </div>
            <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">¡Bienvenido, ${payload.fullName}!</h1>
          </div>

          <!-- Body -->
          <div style="padding: 32px 24px;">
            <h2 style="color: #10b981; font-size: 20px; margin-top: 0;">Tu pago ha sido aprobado con éxito 🎉</h2>
            <p style="color: #cbd5e1; font-size: 15px; line-height: 1.6;">
              Tu comprobante de transferencia y membresía han sido validados manualmente por nuestro equipo académico. Tu cuenta ya se encuentra <strong>ACTIVA</strong> con acceso ilimitado a todos los cursos y rutas profesionales.
            </p>

            <div style="background-color: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 12px; padding: 20px; margin: 24px 0;">
              <h3 style="color: #34d399; font-size: 14px; margin: 0 0 10px 0;">Beneficios de tu Suscripción VIP:</h3>
              <ul style="color: #94a3b8; font-size: 13px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li>Acceso completo a todos los módulos y clases exclusivas.</li>
                <li>Seguimiento interactivo de tu progreso académico.</li>
                <li>Descarga de archivos complementarios (PDF, Word, guías y código).</li>
                <li>Comunidad de desarrolladores y soporte directo.</li>
              </ul>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0;">
              <a href="${this.appUrl}/courses" style="display: inline-block; background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: #ffffff; text-decoration: none; font-weight: 800; font-size: 15px; padding: 14px 32px; border-radius: 12px; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);">
                Entrar al Catálogo de Cursos
              </a>
            </div>

            <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 20px;">
              Si tienes preguntas sobre tu acceso, contáctanos respondiendo directamente a este correo.
            </p>
          </div>

          <!-- Footer -->
          <div style="background-color: #090d16; border-top: 1px solid #1e293b; padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b;">
            © ${new Date().getFullYear()} Academia E-Learning • Plataforma Monolítica Modular
          </div>
        </div>
      </body>
      </html>
    `;

    await this.resend.emails.send({
      from: this.fromEmail,
      to: payload.to,
      subject: '¡Pago Aprobado! Tu cuenta ha sido activada - Academia E-Learning',
      html: htmlTemplate,
    });
  }
}
