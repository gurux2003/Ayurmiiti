import React from 'react';
import { useEffect, useState } from 'react';
import AdminLogin from './AdminLogin';

const AdminRoute = ({ children }) => {
  const ADMIN_SESSION_KEY = 'ayurmitti-admin-logged-in';
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true');

  useEffect(() => {
    setIsAuthenticated(sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true');
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return children;
};

export default AdminRoute;
