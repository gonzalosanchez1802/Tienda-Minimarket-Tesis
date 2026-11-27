import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';
import { HealthModule } from './health/health.module';
import { ProductosModule } from './productos/productos.module';
import { ComprasModule } from './compras/compras.module';
import { VentasModule } from './ventas/ventas.module';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ProveedoresModule } from './proveedores/proveedores.module';
import { LotesModule } from './lotes/lotes.module';
import { CategoriasModule } from './categorias/categorias.module';
import { MermasModule } from './mermas/mermas.module';
import { ConteosModule } from './conteos/conteos.module';
import { KardexModule } from './kardex/kardex.module';
import { ReportesModule } from './reportes/reportes.module';

@Module({
  imports: [
    // Carga y valida las variables de entorno una sola vez, disponible en toda la app
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(3306),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().allow('').required(),
        DB_DATABASE: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().default('8h'),
      }),
    }),

    // Conexión a MySQL vía TypeORM
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        // Hora local de Perú (UTC-5), consistente con fn_hoy_lima() en MySQL
        timezone: '-05:00',

        // Autoregistra las entidades declaradas en cada módulo con TypeOrmModule.forFeature()
        autoLoadEntities: true,

        // CRÍTICO: la base ya fue creada manualmente en Workbench.
        // synchronize:true haría que TypeORM intente modificar las tablas existentes
        // para que coincidan con las entidades — puede alterar o borrar columnas reales.
        synchronize: false,

        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
    }),

    HealthModule,
    ProductosModule,
    ComprasModule,
    VentasModule,
    AuthModule,
    UsuariosModule,
    ProveedoresModule,
    LotesModule,
    CategoriasModule,
    MermasModule,
    ConteosModule,
    KardexModule,
    ReportesModule,
  ],
})
export class AppModule {}