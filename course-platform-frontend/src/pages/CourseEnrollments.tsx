import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { Enrollment, Course } from '../types';
import { toast } from 'react-hot-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function CourseEnrollments() {
  const { id } = useParams<{ id: string }>();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEnrollments = () => {
    api.get(`/courses/${id}/enrollments`)
      .then(response => {
        setEnrollments(response.data);
      })
      .catch(() => {
        toast.error('Failed to fetch enrollments.');
      })
  };
  
  const fetchCourse = () => {
    api.get(`/courses/${id}`)
      .then(response => {
        setCourse(response.data);
      })
      .catch(() => {
        toast.error('Failed to fetch course details.');
      })
  }

  useEffect(() => {
    setIsLoading(true);
    Promise.all([fetchEnrollments(), fetchCourse()]).finally(() => {
      setIsLoading(false);
    });
  }, [id]);

  const handleProgressChange = (enrollmentId: number, progress: number) => {
    setEnrollments(prevEnrollments =>
      prevEnrollments.map(e =>
        e.id === enrollmentId ? { ...e, progress } : e
      )
    );
  };

  const handleUpdateProgress = async (enrollmentId: number, progress: number) => {
    try {
      await api.patch(`/enrollments/${enrollmentId}`, { progress });
      toast.success('Progress updated successfully!');
    } catch (error) {
      toast.error('Failed to update progress.');
    }
  };

  if (isLoading) {
    return <div className="text-center p-8">Loading enrollments...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-2">Manage Enrollments</h1>
      {course && <h2 className="text-xl text-muted-foreground mb-6">for {course.title}</h2>}
      
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Progress (%)</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrollments.map(enrollment => (
            <TableRow key={enrollment.id}>
              <TableCell>{enrollment.user.firstName} {enrollment.user.lastName}</TableCell>
              <TableCell>{enrollment.user.email}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={enrollment.progress}
                  onChange={(e) => handleProgressChange(enrollment.id, parseInt(e.target.value, 10))}
                  className="w-24"
                />
              </TableCell>
              <TableCell className="text-right">
                <Button onClick={() => handleUpdateProgress(enrollment.id, enrollment.progress)}>
                  Update
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}