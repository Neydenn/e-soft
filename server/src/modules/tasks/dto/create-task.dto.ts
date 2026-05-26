import {IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString} from 'class-validator';
import { TaskPriority } from '../entities/task.entity';

export class CreateTaskDto {
    @IsNotEmpty()
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsDateString()
    dueDate: string;

    @IsEnum(TaskPriority)
    priority: TaskPriority;

    @IsOptional()
    @IsInt()
    assigneeId?: number;
}
