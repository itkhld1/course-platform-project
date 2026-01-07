import { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { AuthContext } from '../context/AuthContext';
import { Course } from '../types';
import api from '../utils/api';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function Landing() {
  const auth = useContext(AuthContext);
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);

  useEffect(() => {
    // Fetch a few courses to feature
    api.get('/courses?limit=3')
      .then(response => {
        setFeaturedCourses(response.data);
      })
      .catch(error => {
        console.error('Failed to fetch featured courses:', error);
      });
  }, []);

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative h-[560px] bg-cover bg-center" style={{ backgroundImage: "url('https://www.talentlms.com/blog/wp-content/uploads/2024/05/AI_Learning_29May2024_big-.png')" }}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            {auth?.user ? `Welcome, ${auth.user.firstName}!` : 'Welcome to PAÜ LearnLab'}
          </h1>
          <p className="mt-6 text-lg leading-8">
            The best place to learn and grow.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link to="/courses">
              <Button className='bg-slate-950' size="lg" variant="outline">Browse Courses</Button>
            </Link>
            {!auth?.user && (
              <Link to="/login">
                <Button className='bg-slate-950' size="lg" variant="outline">Login</Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-24 sm:py-32">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Featured Courses</h2>
            <p className="mt-2 text-lg leading-8 text-muted-foreground">
              Get started with our most popular courses.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 gap-x-6">
            {featuredCourses.map(course => (
              <Link to={`/courses/${course.id}`} key={course.id} className="block hover:shadow-lg rounded-lg">
                <Card className="flex flex-col h-full">
                  <img src={course.imageUrl} alt={course.title} className="w-full h-48 object-cover rounded-t-lg"/>
                  <CardHeader>
                    <CardTitle>{course.title}</CardTitle>
                    <CardDescription>
                      Instructor: {course.instructor.firstName} {course.instructor.lastName}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-muted-foreground">{course.description}</p>
                  </CardContent>
                  <CardFooter>
                    <p className="text-lg font-bold">{course.price} {course.currency}</p>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto py-12 px-6 lg:px-8">
          <p className="text-center text-xs leading-5 text-muted-foreground">
            &copy; 2025 PAÜ LearnLab". All rights reserved.
          </p>
          <p className="text-center text-xs leading-5 text-muted-foreground">
            Built by KHALED SAMIM as a project for WEB TABANLI TEKNOLOJİLER assignment.
          </p>
        </div>
      </footer>
    </div>
  );
}
