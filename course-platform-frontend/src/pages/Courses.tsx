import { useState, useEffect, useContext } from 'react';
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
import { Link } from 'react-router-dom';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const auth = useContext(AuthContext);

  useEffect(() => {
    api.get('/courses')
      .then(response => {
        setCourses(response.data);
      })
      .catch(() => {
        toast.error('Failed to fetch courses.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleEnroll = async (e: React.MouseEvent, courseId: number) => {
    e.stopPropagation(); // Prevent the card's Link from being triggered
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
    return <div className="text-center p-8">Loading courses...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Available Courses</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <Link to={`/courses/${course.id}`} key={course.id} className="block hover:shadow-lg rounded-lg">
            <Card className="flex flex-col h-full">
              <img src={course.imageUrl} alt={course.title} className="w-full h-48 object-cover rounded-t-lg"/>
              <CardHeader>
                <CardTitle>{course.title}</CardTitle>
                <CardDescription>
                  Category: {course.category.name} | Instructor: {course.instructor.firstName} {course.instructor.lastName}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-gray-700">{course.description}</p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <p className="text-lg font-bold text-blue-600">{course.price} {course.currency}</p>
                {auth?.user?.role === 'student' && (
                   <Button onClick={(e) => handleEnroll(e, course.id)}>
                      Enroll
                    </Button>
                )}
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
