import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { Category } from 'src/categories/entities/category.entity';
import { Course } from 'src/courses/entities/course.entity';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class SeederService {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async seed() {
    const users = await this.userRepository.find();
    if (users.length === 0) {
      const instructor = await this.usersService.create({
        firstName: 'John',
        lastName: 'Doe',
        email: 'instructor@test.com',
        password: 'password',
        role: 'instructor',
      });

      const student = await this.usersService.create({
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'student@test.com',
        password: 'password',
        role: 'student',
      });

      const webDevCategory = await this.categoryRepository.save({ name: 'Web Development' });
      const mobileDevCategory = await this.categoryRepository.save({ name: 'Mobile Development' });

      await this.courseRepository.save([
        {
          title: 'React for Beginners',
          description: 'A comprehensive guide to learning React from scratch.',
          price: 29.99,
          currency: 'TL',
          imageUrl: 'https://ixorasolution.com/wp-content/uploads/React.js-for-beginners.jpg',
          category: webDevCategory,
          instructor: instructor,
        },
        {
          title: 'Advanced NestJS',
          description: 'Take your NestJS skills to the next level with this advanced course.',
          price: 49.99,
          currency: 'USD',
          imageUrl: 'https://media2.dev.to/dynamic/image/width=1000,height=420,fit=cover,gravity=auto,format=auto/https%3A%2F%2Fgithub.com%2FBrunnerLivio%2Farticles%2Fblob%2Fmaster%2Farticles%2Fadvanced-nestjs-dynamic-providers%2Ffeatured-img.png%3Fraw%3Dtrue',
          category: webDevCategory,
          instructor: instructor,
        },
        {
            title: 'Flutter for Beginners',
            description: 'Learn how to build beautiful native apps with Flutter.',
            price: 39.99,
            currency: 'USD',
            imageUrl: 'https://i.ytimg.com/vi/1ukSR1GRtMU/hq720.jpg?sqp=-oaymwEXCK4FEIIDSFryq4qpAwkIARUAAIhCGAE=&rs=AOn4CLDUyl3KOopokI1PXyyjDU1AcOljdA',
            category: mobileDevCategory,
            instructor: instructor,
        }
      ]);
    }
  }
}