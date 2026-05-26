import { Module } from '@nestjs/common';
import { DatabaseModule } from './infrastructure/database.module';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { RedisModule } from './infrastructure/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { UsersModule } from './modules/users/users.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
        }),
        DatabaseModule,
        RedisModule,
        AuthModule,
        TasksModule,
        UsersModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
