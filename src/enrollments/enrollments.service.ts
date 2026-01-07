import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from './entities/enrollment.entity';
import { User } from 'src/users/entities/user.entity';
import { Course } from 'src/courses/entities/course.entity';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
  ) {}

  async create(userId: number, createEnrollmentDto: CreateEnrollmentDto) {
    const { courseId, progress } = createEnrollmentDto;

    // Check if enrollment already exists
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: {
        user: { id: userId },
        course: { id: courseId },
      },
    });

    if (existingEnrollment) {
      throw new ConflictException('You are already enrolled in this course');
    }

    const newEnrollment = this.enrollmentRepository.create({
      user: { id: userId } as User,
      course: { id: courseId } as Course,
      progress: progress || 0,
    });

    return this.enrollmentRepository.save(newEnrollment);
  }

  findAll() {
    return this.enrollmentRepository.find({
      relations: ['user', 'course', 'course.instructor'],
    });
  }

  findEnrollmentsForCourse(courseId: number) {
    return this.enrollmentRepository.find({
      where: { course: { id: courseId } },
      relations: ['user'],
    });
  }

  findOne(id: number) {
    return this.enrollmentRepository.findOne({
      where: { id },
      relations: ['user', 'course'],
    });
  }

  async update(
    id: number,
    updateEnrollmentDto: UpdateEnrollmentDto,
    instructorId: number,
  ) {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations: ['course', 'course.instructor'],
    });

    if (!enrollment) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }

    if (enrollment.course.instructor.id !== instructorId) {
      throw new UnauthorizedException(
        'You are not authorized to update this enrollment',
      );
    }

    Object.assign(enrollment, updateEnrollmentDto);
    return this.enrollmentRepository.save(enrollment);
  }

  async remove(id: number, userId: number) {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!enrollment) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }

    if (enrollment.user.id !== userId) {
      throw new UnauthorizedException(
        'You are not authorized to delete this enrollment',
      );
    }
    
    return this.enrollmentRepository.delete(id);
  }

  async findUserEnrollments(userId: number): Promise<Enrollment[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { user: { id: userId } },
      relations: ['course', 'course.category', 'course.instructor'],
    });
    return enrollments;
  }
}
