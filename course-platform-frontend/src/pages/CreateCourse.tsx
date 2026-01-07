import CourseForm from '../components/CourseForm';
import { useNavigate } from 'react-router-dom';

export default function CreateCourse() {
  const navigate = useNavigate();

  const handleCreateSuccess = () => {
    // After creating a course, redirect to the dashboard
    navigate('/dashboard');
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Create a New Course</h1>
      <CourseForm onSubmitSuccess={handleCreateSuccess} />
    </div>
  );
}
