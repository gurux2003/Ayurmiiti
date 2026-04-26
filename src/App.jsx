import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ComingSoon from './components/ComingSoon';
import AdminDashboard from './components/AdminDashboard';
import AdminRoute from './components/AdminRoute';
import MainApp from './MainApp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ComingSoon />} />
        <Route path="/shop" element={<MainApp />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

