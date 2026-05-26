import {Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/jwt/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) {}

    @Get()
    findTasks(@Req() request: AuthenticatedRequest) {
        return this.tasksService.findTasks(request.user!.sub);
    }

    @Post()
    createTask(
        @Req() request: AuthenticatedRequest,
        @Body() createTaskDto: CreateTaskDto,
    ) {
        return this.tasksService.createTask(request.user!.sub, createTaskDto);
    }

    @Patch(':id')
    updateTask(
        @Param('id', ParseIntPipe) id: number,
        @Req() request: AuthenticatedRequest,
        @Body() updateTaskDto: UpdateTaskDto,
    ) {
        return this.tasksService.updateTask(
            id,
            request.user!.sub,
            updateTaskDto,
        );
    }
}
