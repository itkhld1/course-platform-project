import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { Course } from '../types';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function CourseDetail() {
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { id } = useParams<{ id: string }>();
  const auth = useContext(AuthContext);

  useEffect(() => {
    api.get(`/courses/${id}`)
      .then(response => {
        setCourse(response.data);
      })
      .catch(() => {
        toast.error('Failed to fetch course details.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  const handleEnroll = async (courseId: number) => {
    if (!auth?.token) {
      toast.error('You must be logged in to enroll.');
      return;
    }
    try {
      await api.post('/enrollments', { courseId });
      toast.success('Successfully enrolled!');
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Enrollment failed.';
      toast.error(msg);
    }
  };

  if (isLoading) {
    return <div className="text-center p-8">Loading course...</div>;
  }

  if (!course) {
    return <div className="text-center p-8">Course not found.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <Card>
        <img src={course.imageUrl} alt={course.title} className="w-full h-96 object-cover rounded-t-lg"/>
        <CardHeader>
          <CardTitle className="text-4xl">{course.title}</CardTitle>
          <CardDescription>
            Category: {course.category.name} | Instructor: {course.instructor.firstName} {course.instructor.lastName}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">{course.description}</p>
        </CardContent>
        <CardFooter className="flex justify-between items-center">
          <p className="text-2xl font-bold text-blue-600">{course.price} {course.currency}</p>
          {auth?.user?.role === 'student' && (
             <Button onClick={() => handleEnroll(course.id)} size="lg">
                Enroll
              </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
