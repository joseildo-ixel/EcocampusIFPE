import * as argon2 from 'argon2';
import { AppDataSource } from './data-source';
import { UsuarioRole } from './common/enums/usuario-role.enum';
import { Usuario } from './usuario/entities/usuario.entity';

async function semearAdministrador(): Promise<void> {
  const senha = process.env.ADMIN_PASSWORD;
  if (!senha) {
    throw new Error('Defina ADMIN_PASSWORD antes de executar seed:admin');
  }

  const email = process.env.ADMIN_EMAIL || 'admin@ecocampusifpe.local';
  const nome = process.env.ADMIN_NAME || 'Administrador';

  await AppDataSource.initialize();
  try {
    const usuarios = AppDataSource.getRepository(Usuario);
    const existente = await usuarios.findOneBy({ email });
    const administrador = usuarios.create({
      ...existente,
      nome,
      email,
      senhaHash: await argon2.hash(senha),
      role: UsuarioRole.ADMIN,
      ativo: true,
    });

    await usuarios.save(administrador);
    console.log(`Administrador ${email} criado ou atualizado.`);
  } finally {
    await AppDataSource.destroy();
  }
}

void semearAdministrador().catch((erro: unknown) => {
  console.error('Falha ao semear administrador:', erro);
  process.exitCode = 1;
});
