import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db } from './client';

async function runMigration() {
  console.log('⏳ Ejecutando migraciones SQL en PostgreSQL...');
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('✅ Migraciones aplicadas con éxito.');
  process.exit(0);
}

runMigration().catch((err) => {
  console.error('❌ Error al ejecutar migraciones:', err);
  process.exit(1);
});
