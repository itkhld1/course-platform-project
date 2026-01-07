import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Course, Enrollment } from '../types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function Dashboard() {
  const auth = useContext(AuthContext);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchInstructorCourses = () => {
    api.get('/courses/instructor/me')
      .then(response => {
        setMyCourses(response.data);
      })
      .catch(error => {
        toast.error(`Failed to fetch your courses.`);
        console.error(error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const fetchStudentEnrollments = () => {
    api.get('/enrollments/my-courses')
      .then(response => {
        setEnrolledCourses(response.data);
      })
      .catch(error => {
        toast.error(`Failed to fetch your courses.`);
        console.error(error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (!auth?.user) return;

    setIsLoading(true);
    if (auth.user.role === 'instructor') {
      fetchInstructorCourses();
    } else {
      fetchStudentEnrollments();
    }
  }, [auth?.user]);

  const handleDeleteCourse = async (courseId: number) => {
    if (!confirm('Are you sure you want to delete this course?')) {
      return;
    }
    try {
      await api.delete(`/courses/${courseId}`);
      toast.success('Course deleted successfully!');
      fetchInstructorCourses(); // Refresh the list
    } catch (error) {
      toast.error('Failed to delete course.');
    }
  };

  const handleUnenroll = async (enrollmentId: number) => {
    if (!confirm('Are you sure you want to un-enroll from this course?')) {
      return;
    }
    try {
      await api.delete(`/enrollments/${enrollmentId}`);
      toast.success('Successfully un-enrolled!');
      fetchStudentEnrollments(); // Refresh the list
    } catch (error) {
      toast.error('Failed to un-enroll.');
    }
  };

  if (!auth) return null;

  const { user } = auth;

  const InstructorDashboard = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">My Courses</h3>
        <div className="space-x-2">
          <Link to="/courses/create">
            <Button>Create New Course</Button>
          </Link>
          <Link to="/manage-categories">
            <Button variant="secondary">Manage Categories</Button>
          </Link>
        </div>
      </div>
      {isLoading ? (
        <p>Loading courses...</p>
      ) : myCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myCourses.map(course => (
            <Card key={course.id}>
              <img src={course.imageUrl} alt={course.title} className="w-full h-48 object-cover rounded-t-lg"/>
              <CardHeader>
                <CardTitle>{course.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mt-1">{course.description}</p>
                <p className="mt-4">{course.enrollments.length} enrolled</p>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Link to={`/courses/${course.id}/enrollments`}>
                  <Button variant="ghost" size="sm">Manage Enrollments</Button>
                </Link>
                <Link to={`/courses/${course.id}/edit`}>
                  <Button variant="outline" size="sm">Edit</Button>
                </Link>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteCourse(course.id)}>
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <p>You haven't created any courses yet.</p>
      )}
    </div>
  );

  const StudentDashboard = () => (
     <div>
      <h3 className="text-xl font-semibold">Enrolled Courses</h3>
      {isLoading ? (
        <p>Loading courses...</p>
      ) : enrolledCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrolledCourses.map(enrollment => (
            <Card key={enrollment.id}>
              <img src={enrollment.course.imageUrl} alt={enrollment.course.title} className="w-full h-48 object-cover rounded-t-lg"/>
              <CardHeader>
                <CardTitle>{enrollment.course.title}</CardTitle>
                <CardDescription>Instructor: {enrollment.course.instructor.firstName} {enrollment.course.instructor.lastName}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span>Progress</span>
                  <span>{enrollment.progress}%</span>
                </div>
                <Progress value={enrollment.progress} className="mt-2" />
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button variant="destructive" size="sm" onClick={() => handleUnenroll(enrollment.id)}>
                  Un-enroll
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <p>You are not enrolled in any courses yet.</p>
      )}
    </div>
  );


  return (
    <div className="container mx-auto p-4">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </header>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Welcome, {user?.firstName} {user?.lastName}!</CardTitle>
          <CardDescription>
            Your role is: <span className="font-medium text-blue-600 capitalize">{user?.role}</span>
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="mt-8">
        {user?.role === 'instructor' ? <InstructorDashboard /> : <StudentDashboard />}
      </div>
    </div>
  );
}
