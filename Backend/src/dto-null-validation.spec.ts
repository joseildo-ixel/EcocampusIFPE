import 'reflect-metadata';
import { plainToInstance, type ClassConstructor } from 'class-transformer';
import { validateSync, type ValidationError } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateDescarteDto } from './Descarte/dto/create-descarte.dto';
import { UpdateDescarteDto } from './Descarte/dto/update-descarte.dto';
import { CreateColetorDto } from './coletor/dto/create-coletor.dto';
import { UpdateColetorDto } from './coletor/dto/update-coletor.dto';
import { CreateObjetoDto } from './objetos/dto/create-objeto.dto';
import { UpdateObjetoDto } from './objetos/dto/update-objeto.dto';
import { CreateUsuarioDto } from './usuario/dto/create-usuario.dto';
import { UpdateUsuarioDto } from './usuario/dto/update-usuario.dto';

function validationErrors<T extends object>(
  dto: ClassConstructor<T>,
  value: Record<string, unknown>,
): ValidationError[] {
  return validateSync(plainToInstance(dto, value));
}

describe('DTO optional fields and null handling', () => {
  it('rejects null in optional non-nullable creation fields', () => {
    const cases: Array<[ClassConstructor<object>, string]> = [
      [CreateUsuarioDto, 'role'],
      [CreateUsuarioDto, 'ativo'],
      [CreateObjetoDto, 'pertencePatrimonio'],
      [CreateObjetoDto, 'ativo'],
      [CreateColetorDto, 'ativo'],
      [CreateDescarteDto, 'status'],
      [CreateDescarteDto, 'dataDescarte'],
      [CreateDescarteDto, 'itens'],
    ];

    for (const [dto, property] of cases) {
      expect(
        validationErrors(dto, { [property]: null }).some(
          (error) => error.property === property,
        ),
      ).toBe(true);
    }
  });

  it('rejects null in inherited update fields while allowing omitted fields', () => {
    const cases: Array<[ClassConstructor<object>, string]> = [
      [UpdateUsuarioDto, 'nome'],
      [UpdateObjetoDto, 'nome'],
      [UpdateColetorDto, 'localizacao'],
      [UpdateDescarteDto, 'tipoResiduo'],
    ];

    for (const [dto, property] of cases) {
      expect(
        validationErrors(dto, { [property]: null }).some(
          (error) => error.property === property,
        ),
      ).toBe(true);
      expect(validationErrors(dto, {})).toHaveLength(0);
    }
  });

  it('preserves null for nullable disposal observations', () => {
    expect(
      validationErrors(CreateDescarteDto, { observacoes: null }).some(
        (error) => error.property === 'observacoes',
      ),
    ).toBe(false);
    expect(
      validationErrors(UpdateDescarteDto, { observacoes: null }).some(
        (error) => error.property === 'observacoes',
      ),
    ).toBe(false);
  });
});
