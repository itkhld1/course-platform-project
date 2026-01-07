import { Course } from './';
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: 'student' | 'instructor';
}

export interface Category {
  id: number;
  name: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  price: number;
  currency: string;
  imageUrl: string;
  category: Category;
  instructor: User;
  enrollments: Enrollment[];
}

export interface Enrollment {
  id: number;
  enrolledAt: Date;
  progress: number;
  course: Course;
  user: User;
}