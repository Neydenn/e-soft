import {BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import { AuthRepository } from '../auth/auth.repo';
import { AuthService } from '../auth/auth.service';
import { UserEntity } from '../auth/entities/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskEntity, TaskStatus } from './entities/task.entity';
import { TasksRepository } from './tasks.repo';
import { TaskResponse } from './tasks.types';

@Injectable()
export class TasksService {
    constructor(
        private readonly tasksRepo: TasksRepository,
        private readonly authRepo: AuthRepository,
        private readonly authService: AuthService,
    ) {}

    async findTasks(userId: number): Promise<TaskResponse[]> {
        const tasks = await this.tasksRepo.findVisibleTasks(userId);
        return tasks.map((task) => this.toTaskResponse(task));
    }

    async createTask(userId: number, createTaskDto: CreateTaskDto): Promise<TaskResponse> {
        const creator = await this.getUser(userId);
        const assignee = await this.getAvailableAssignee(
            userId,
            createTaskDto.assigneeId,
        );
        const task = this.tasksRepo.create({
            title: createTaskDto.title,
            description: createTaskDto.description ?? null,
            due_date: new Date(createTaskDto.dueDate),
            priority: createTaskDto.priority,
            status: TaskStatus.TODO,
            creator,
            assignee,
        });
        const savedTask = await this.tasksRepo.save(task);
        const visibleTask = await this.tasksRepo.findVisibleTaskById(
            savedTask.id,
            userId,
        );

        return this.toTaskResponse(visibleTask ?? savedTask);
    }

    async updateTask(id: number, userId: number, updateTaskDto: UpdateTaskDto): Promise<TaskResponse> {
        const task = await this.tasksRepo.findVisibleTaskById(id, userId);

        if (!task) {
            throw new NotFoundException('Задача не найдена');
        }
        const user = await this.getUser(userId);
        const creatorIsManager = user.manager?.id === task.creator.id;

        if (creatorIsManager && this.hasBlockedTaskFields(updateTaskDto)) {
            throw new ForbiddenException(
                'Можно изменить только статус задачи руководителя',
            );
        }

        if (updateTaskDto.title !== undefined) {
            task.title = updateTaskDto.title;
        }

        if (updateTaskDto.description !== undefined) {
            task.description = updateTaskDto.description;
        }

        if (updateTaskDto.dueDate !== undefined) {
            task.due_date = new Date(updateTaskDto.dueDate);
        }

        if (updateTaskDto.priority !== undefined) {
            task.priority = updateTaskDto.priority;
        }

        if (updateTaskDto.status !== undefined) {
            task.status = updateTaskDto.status;
        }

        if (updateTaskDto.assigneeId !== undefined) {
            task.assignee = await this.getAvailableAssignee(
                userId,
                updateTaskDto.assigneeId,
            );
        }

        const savedTask = await this.tasksRepo.save(task);
        const visibleTask = await this.tasksRepo.findVisibleTaskById(
            savedTask.id,
            userId,
        );
        return this.toTaskResponse(visibleTask ?? savedTask);
    }

    private async getAvailableAssignee(userId: number, assigneeId?: number): Promise<UserEntity> {
        const currentUser = await this.getUser(userId);

        if (!assigneeId || assigneeId === userId) {
            return currentUser;
        }

        const assignee = await this.authRepo.findUserById(assigneeId);

        if (!assignee || assignee.manager?.id !== userId) {
            throw new BadRequestException(
                'Ответственный должен быть вами или вашим подчиненным',
            );
        }

        return assignee;
    }

    private async getUser(userId: number): Promise<UserEntity> {
        const user = await this.authRepo.findUserById(userId);
        if (!user) {
            throw new UnauthorizedException('User no longer exists');
        }
        return user;
    }

    private hasBlockedTaskFields(updateTaskDto: UpdateTaskDto): boolean {
        return Object.keys(updateTaskDto).some((key) => key !== 'status');
    }

    private toTaskResponse(task: TaskEntity): TaskResponse {
        return {
            id: task.id,
            title: task.title,
            description: task.description,
            dueDate: task.due_date,
            createdAt: task.created_at,
            updatedAt: task.updated_at,
            priority: task.priority,
            status: task.status,
            creator: this.authService.toUserResponse(task.creator),
            assignee: this.authService.toUserResponse(task.assignee),
        };
    }
}
