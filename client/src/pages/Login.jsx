import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  try {
    const res = await api.post("/auth/login", formData);
    const { token, user } = res.data;

    // salvăm tokenul și datele utilizatorului
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    // redirecționare în funcție de rol
    if (user.role === "vanzator") {
      navigate("/dashboard");
    } else {
      navigate("/buyer");
    }
  } catch (err) {
    console.error(err);
    setError("Email sau parolă incorectă.");
  }
};


  return (
    <div className="login-page">
      <div className="login-card">
        <h2 className="login-title">Autentificare</h2>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Parolă"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit">Login</button>
        </form>
        <p className="register-link">
          Nu ai cont? <a href="/register">Creează unul</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
