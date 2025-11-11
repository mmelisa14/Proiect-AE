import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';

import Register from "./pages/Register";
import UserHome from "./pages/UserHome";
import Dashboard from "./pages/Dashboard";
import BuyerD from "./pages/buyer/BuyerD";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
    
        <Route path="/home" element={<UserHome />} />
      <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
         <Route path="/buyer" element={<BuyerD />} /> {/* buyer */}
      </Routes>
    </Router>
  );
}

export default App;
