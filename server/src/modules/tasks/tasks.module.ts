import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { TaskEntity } from './entities/task.entity';
import { TasksController } from './tasks.controller';
import { TasksRepository } from './tasks.repo';
import { TasksService } from './tasks.service';

@Module({
    imports: [TypeOrmModule.forFeature([TaskEntity]), AuthModule],
    controllers: [TasksController],
    providers: [TasksService, TasksRepository],
})
export class TasksModule {}
