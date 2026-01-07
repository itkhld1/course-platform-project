import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { EnrollmentsService } from 'src/enrollments/enrollments.service';

@Controller('courses')
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly enrollmentsService: EnrollmentsService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  create(@Body() createCourseDto: CreateCourseDto, @Req() req) {
    // We pass the instructor's id from the JWT payload to the service
    return this.coursesService.create({
      ...createCourseDto,
      instructorId: req.user.id,
    });
  }

  @Get()
  findAll() {
    return this.coursesService.findAll();
  }

  @Get('instructor/me')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  findMy(@Req() req) {
    return this.coursesService.findAllByInstructor(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(+id);
  }

  @Get(':id/enrollments')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  findEnrollments(@Param('id') id: string) {
    return this.enrollmentsService.findEnrollmentsForCourse(+id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @Req() req,
  ) {
    // Add a check to ensure instructor can only update their own courses
    return this.coursesService.update(+id, updateCourseDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  remove(@Param('id') id: string, @Req() req) {
    // Add a check to ensure instructor can only delete their own courses
    return this.coursesService.remove(+id, req.user.id);
  }
}