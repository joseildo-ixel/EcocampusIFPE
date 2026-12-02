const { AppDataSource } = require('../dist/data-source');

async function main() {
  try {
    await AppDataSource.initialize();

    const existemPendentes = await AppDataSource.showMigrations();

    if (existemPendentes) {
      console.error('ERRO: existem migrations pendentes.');
      process.exitCode = 1;
    } else {
      console.log('OK: todas as migrations estão aplicadas.');
    }
  } catch (error) {
    console.error('Falha ao verificar migrations:', error);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

main();
