import React, { useState } from "react";
import "../styles/Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      // Thay đổi URL API cho phù hợp với backend của bạn
      const response = await fetch("http://localhost:8081/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (data.token) {
        // Lưu token và thông tin user vào sessionStorage
        sessionStorage.setItem("hrm_token", data.token);
        sessionStorage.setItem(
          "hrm_user",
          JSON.stringify({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            position: data.position,
            permission: data.permission,
            img: data.img,
          })
        );
        window.location.href = "/";
      } else {
        setErrorMsg(data.message || "Đăng nhập thất bại!");
      }
    } catch (error) {
      setErrorMsg("Lỗi kết nối: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-logo">
        <img src="/Logo.svg" alt="Logo" />
      </div>
      <h2 className="login-title">Đăng nhập HRM System</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Mật khẩu</label>
          <input
            type="password"
            id="password"
            value={password}
            required
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        {errorMsg && <div className="error-msg">{errorMsg}</div>}
        <button type="submit" className="login-btn" disabled={loading}>
          Đăng nhập
          {loading && <span className="loading"></span>}
        </button>
      </form>
    </div>
  );
};

export default Login;
