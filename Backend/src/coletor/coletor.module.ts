import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ColetorService } from './coletor.service';
import { ColetorController } from './coletor.controller';
import { Coletor } from './entities/coletor.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Coletor]), AuthModule],
  controllers: [ColetorController],
  providers: [ColetorService],
})
export class ColetorModule {}
