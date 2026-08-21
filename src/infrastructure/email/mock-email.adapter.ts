import { IEmailService, SendEmailPayload } from '../../core/application/ports/email.service.port';

export class MockEmailService implements IEmailService {
  public async sendPendingApprovalNotification(payload: SendEmailPayload): Promise<void> {
    console.log('\n======================================================');
    console.log('📧 [MOCK EMAIL SERVICE] -> REGISTRO RECIBIDO (PENDING_APPROVAL)');
    console.log(`Para: ${payload.fullName} <${payload.to}>`);
    console.log('Asunto: Tu cuenta ha sido creada y está pendiente de activación');
    console.log('Cuerpo:');
    console.log(`  Hola ${payload.fullName},`);
    console.log('  Hemos recibido tu registro con éxito.');
    console.log('  Tu cuenta se encuentra actualmente en proceso de revisión');
    console.log('  manual de pago por parte de un Administrador.');
    console.log('  Te enviaremos una confirmación en cuanto tu acceso sea activado.');
    console.log('======================================================\n');
  }

  public async sendAccountActivatedNotification(payload: SendEmailPayload): Promise<void> {
    console.log('\n======================================================');
    console.log('📧 [MOCK EMAIL SERVICE] -> CUENTA ACTIVADA (ACTIVE)');
    console.log(`Para: ${payload.fullName} <${payload.to}>`);
    console.log('Asunto: ¡Bienvenido! Tu cuenta ha sido activada');
    console.log('Cuerpo:');
    console.log(`  Hola ${payload.fullName},`);
    console.log('  ¡Excelente noticia! Tu pago y cuenta han sido aprobados manualmente.');
    console.log('  Ya tienes acceso total e ilimitado al contenido exclusivo.');
    console.log('  Inicia sesión en la plataforma para comenzar.');
    console.log('======================================================\n');
  }
}
