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
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Req() req, @Body() createEnrollmentDto: any) {
    // Automatically link the enrollment to the logged-in user
    // We expect the frontend to send { courseId: 1 }
    const userId = req.user.id;
    return this.enrollmentsService.create(userId, createEnrollmentDto);
  }

  // i have to do this file

  @Get('my-courses')
  @UseGuards(AuthGuard('jwt'))
  findMyCourses(@Req() req) {
    // We need to implement this in the service next!
    return this.enrollmentsService.findUserEnrollments(req.user.id);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  findAll() {
    return this.enrollmentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.enrollmentsService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('instructor')
  update(
    @Param('id') id: string,
    @Body() updateEnrollmentDto: UpdateEnrollmentDto,
    @Req() req,
  ) {
    const instructorId = req.user.id;
    return this.enrollmentsService.update(+id, updateEnrollmentDto, instructorId);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    return this.enrollmentsService.remove(+id, userId);
  }
}
