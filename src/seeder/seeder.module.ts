import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederService } from './seeder.service';
import { UsersModule } from 'src/users/users.module';
import { CategoriesModule } from 'src/categories/categories.module';
import { CoursesModule } from 'src/courses/courses.module';
import { User } from 'src/users/entities/user.entity';
import { Category } from 'src/categories/entities/category.entity';
import { Course } from 'src/courses/entities/course.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Category, Course]),
    UsersModule,
    CategoriesModule,
    CoursesModule,
  ],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
