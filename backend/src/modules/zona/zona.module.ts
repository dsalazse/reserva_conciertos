import { Module } from '@nestjs/common';
import { ZonaController } from './zona.controller';
import { ZonaService } from './service/zona.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ZonaController],
  providers: [ZonaService]
})
export class ZonaModule {}
