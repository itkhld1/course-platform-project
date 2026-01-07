import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CourseForm from '../components/CourseForm';
import { Course } from '../types';
import api from '../utils/api';
import { toast } from 'react-hot-toast';

export default function EditCourse() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  const handleUpdateSuccess = () => {
    // After updating a course, redirect to the dashboard
    navigate('/dashboard');
  };

  if (isLoading) {
    return <div className="text-center p-8">Loading course...</div>;
  }

  if (!course) {
    return <div className="text-center p-8">Course not found.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Edit Course</h1>
      <CourseForm course={course} onSubmitSuccess={handleUpdateSuccess} />
    </div>
  );
}
