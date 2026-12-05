import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CriaSessao1794139000981 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'sessao',
        columns: [
          {
            name: 'sid',
            type: 'varchar',
            isPrimary: true,
            isNullable: false,
          },
          {
            name: 'sess',
            type: 'json',
            isNullable: false,
          },
          {
            name: 'expire',
            type: 'timestamp',
            precision: 6,
            isNullable: false,
          },
        ],
      }),
    );
    await queryRunner.createIndex(
      'sessao',
      new TableIndex({
        name: 'IDX_sessao_expire',
        columnNames: ['expire'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('sessao');
  }
}
