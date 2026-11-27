import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Conteo } from './entities/conteo.entity';
import { DetalleConteo } from './entities/detalle-conteo.entity';
import { ConteosService } from './conteos.service';
import { ConteosController } from './conteos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Conteo, DetalleConteo])],
  controllers: [ConteosController],
  providers: [ConteosService],
  exports: [ConteosService],
})
export class ConteosModule {}
