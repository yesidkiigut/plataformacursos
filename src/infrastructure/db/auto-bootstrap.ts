import { syncTables } from './sync-tables';

let bootstrapped = false;
let isBootstrapping = false;

export async function ensureDatabaseBootstrapped(): Promise<void> {
  if (bootstrapped || isBootstrapping) return;
  isBootstrapping = true;

  try {
    await syncTables();
    bootstrapped = true;
  } catch (error) {
    console.warn('[AutoBootstrap] Advertencia durante la sincronización inicial de base de datos:', error);
  } finally {
    isBootstrapping = false;
  }
}
