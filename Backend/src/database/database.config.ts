import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Descarte } from '../Descarte/entities/descarte.entity';
import { Coletor } from '../coletor/entities/coletor.entity';
import { DescarteItem } from '../objetos/entities/descarte-item.entity';
import { Objeto } from '../objetos/entities/objeto.entity';
import { CompleteDomainSchema1000000000001 } from '../migrations/1000000000001-CompleteDomainSchema';
import { CreateTables1000000000000 } from '../migrations/1000000000000-CreateTables';
import { PreserveDisposalHistory1000000000002 } from '../migrations/1000000000002-PreserveDisposalHistory';
import { UserAndDatabaseConstraints1000000000003 } from '../migrations/1000000000003-UserAndDatabaseConstraints';
import { AddObjectAssetFlag1000000000004 } from '../migrations/1000000000004-AddObjectAssetFlag';
import { Usuario } from '../usuario/entities/usuario.entity';
import { CriaSessao1794139000981 } from './migrations/1794139000981-CriaSessao';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5433),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'senha123',
  database: process.env.DB_NAME || 'ecocampus',
  ssl:
    process.env.DB_SSL?.toLowerCase() === 'true'
      ? { rejectUnauthorized: false }
      : undefined,
  entities: [Usuario, Objeto, Coletor, Descarte, DescarteItem],
  migrations: [
    CreateTables1000000000000,
    CompleteDomainSchema1000000000001,
    PreserveDisposalHistory1000000000002,
    UserAndDatabaseConstraints1000000000003,
    AddObjectAssetFlag1000000000004,
    CriaSessao1794139000981,
  ],
  migrationsRun: true,
  synchronize: false,
  logging: process.env.NODE_ENV === 'production' ? ['error'] : true,
};
