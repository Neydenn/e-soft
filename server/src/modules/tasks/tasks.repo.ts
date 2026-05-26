import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskEntity } from './entities/task.entity';

@Injectable()
export class TasksRepository {
    constructor(
        @InjectRepository(TaskEntity)
        private readonly taskRepository: Repository<TaskEntity>,
    ) {}

    findVisibleTasks(userId: number): Promise<TaskEntity[]> {
        return this.taskRepository
            .createQueryBuilder('task')
            .leftJoinAndSelect('task.creator', 'creator')
            .leftJoinAndSelect('creator.manager', 'creatorManager')
            .leftJoinAndSelect('task.assignee', 'assignee')
            .leftJoinAndSelect('assignee.manager', 'assigneeManager')
            .where('creator.id = :userId', { userId })
            .orWhere('assignee.id = :userId', { userId })
            .orWhere('assigneeManager.id = :userId', { userId })
            .orderBy('task.updated_at', 'DESC')
            .getMany();
    }

    findVisibleTaskById(
        id: number,
        userId: number,
    ): Promise<TaskEntity | null> {
        return this.taskRepository
            .createQueryBuilder('task')
            .leftJoinAndSelect('task.creator', 'creator')
            .leftJoinAndSelect('creator.manager', 'creatorManager')
            .leftJoinAndSelect('task.assignee', 'assignee')
            .leftJoinAndSelect('assignee.manager', 'assigneeManager')
            .where('task.id = :id', { id })
            .andWhere(
                '(creator.id = :userId OR assignee.id = :userId OR assigneeManager.id = :userId)',
                { userId },
            )
            .getOne();
    }

    save(task: TaskEntity): Promise<TaskEntity> {
        return this.taskRepository.save(task);
    }

    create(data: Partial<TaskEntity>): TaskEntity {
        return this.taskRepository.create(data);
    }
}
