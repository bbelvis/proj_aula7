import { Module } from '@nestjs/common';
import { DescarteModule } from './descarte/descarte.module';

@Module({
  imports: [DescarteModule],
  controllers: [],
  providers: [],
})
export class AppModule {}