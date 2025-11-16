import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, admin = false }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token) {
    return <Navigate to={admin ? '/admin/login' : '/login'} />;
  }

  if (admin && user.role !== 'admin') {
    return <Navigate to="/login" />;
  }

  return children;
};

export default PrivateRoute;
