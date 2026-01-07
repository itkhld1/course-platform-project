import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = () => {
  const auth = useContext(AuthContext);

  if (!auth) {
    return null; // Or a loading spinner
  }

  if (auth.isLoading) {
    return <div>Loading...</div>; // Or a proper loading spinner component
  }

  return auth.token ? <Outlet /> : <Navigate to="/login" />;
};

export default ProtectedRoute;