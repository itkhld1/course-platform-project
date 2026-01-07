import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Category } from 'src/categories/entities/category.entity';
import { User } from 'src/users/entities/user.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createCourseDto: CreateCourseDto & { instructorId: number }) {
    const category = await this.categoryRepository.findOneBy({
      id: createCourseDto.categoryId,
    });
    if (!category) {
      throw new NotFoundException(
        `Category with ID ${createCourseDto.categoryId} not found`,
      );
    }

    const instructor = await this.userRepository.findOneBy({
      id: createCourseDto.instructorId,
    });
    if (!instructor) {
      throw new NotFoundException(
        `Instructor with ID ${createCourseDto.instructorId} not found`,
      );
    }

    const newCourse = this.courseRepository.create({
      ...createCourseDto,
      category,
      instructor,
    });

    return this.courseRepository.save(newCourse);
  }

  findAll() {
    return this.courseRepository.find({ relations: ['category', 'instructor'] });
  }

  findAllByInstructor(instructorId: number) {
    return this.courseRepository.find({
      where: { instructor: { id: instructorId } },
      relations: ['category', 'enrollments'],
    });
  }

  findOne(id: number) {
    return this.courseRepository.findOne({
      where: { id },
      relations: ['category', 'instructor'],
    });
  }

  async update(
    id: number,
    updateCourseDto: UpdateCourseDto,
    instructorId: number,
  ) {
    const course = await this.findOne(id);
    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    if (course.instructor.id !== instructorId) {
      throw new UnauthorizedException('You can only update your own courses');
    }

    // Handle category update if categoryId is provided
    if (updateCourseDto.categoryId) {
      const category = await this.categoryRepository.findOneBy({
        id: updateCourseDto.categoryId,
      });
      if (!category) {
        throw new NotFoundException(
          `Category with ID ${updateCourseDto.categoryId} not found`,
        );
      }
      // This is a bit tricky, the spread below won't assign the category object
      delete updateCourseDto.categoryId;
      (course as any).category = category;
    }

    Object.assign(course, updateCourseDto);
    return this.courseRepository.save(course);
  }

  async remove(id: number, instructorId: number) {
    const course = await this.findOne(id);
    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    if (course.instructor.id !== instructorId) {
      throw new UnauthorizedException('You can only delete your own courses');
    }

    const result = await this.courseRepository.delete(id);
    return result;
  }
}