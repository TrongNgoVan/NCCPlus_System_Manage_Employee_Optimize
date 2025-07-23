import React, { useEffect, useState } from "react";
import "../styles/Login.css";
// Nếu bạn dùng React Router v6 trở lên:
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  // Set background cho body bằng JS để luôn hoạt động
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background =
      "url(/NCC-family.jpg) center/cover no-repeat, linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    return () => {
      document.body.style.background = prev;
    };
  }, []);

  // State điều khiển hiển thị box
  const [showOtpBox, setShowOtpBox] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordArea, setShowPasswordArea] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [otpError, setOtpError] = useState("");
  const [sendOtpLoading, setSendOtpLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  // Hiện link chuyển đổi
  const [showPassLink, setShowPassLink] = useState(true);
  const [showOtpLink, setShowOtpLink] = useState(false);

  // Xử lý nút "Login With Mezon"
  const handleMezonLogin = () => {
    setShowOtpBox(true);
    setShowPasswordArea(false);
    setShowPassLink(true);
    setShowOtpLink(false);
    setOtpError("");
    setEmail("");
    setPass("");
  };

  // Chuyển sang chế độ email/password
  const handleSwitchToPass = (e) => {
    e.preventDefault();
    setShowPasswordArea(true);
    setShowPassLink(false);
    setShowOtpLink(true);
    setOtpError("");
    setPass("");
  };

  // Chuyển lại chế độ OTP
  const handleSwitchToOtp = (e) => {
    e.preventDefault();
    setShowPasswordArea(false);
    setShowPassLink(true);
    setShowOtpLink(false);
    setOtpError("");
    setPass("");
  };

  // Nút Back
  const handleBack = () => {
    setShowOtpBox(false);
  };

  // Gửi OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSendOtpLoading(true);
    setOtpError("");
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("OTP đã được gửi tới email của bạn.");
      } else {
        setOtpError(data.error || "Gửi OTP thất bại");
      }
    } catch (err) {
      setOtpError("Lỗi kết nối");
    } finally {
      setSendOtpLoading(false);
    }
  };

  // Đăng nhập bằng email/password
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !pass) return;
    setLoginLoading(true);
    setOtpError("");
    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (res.ok) {
        sessionStorage.setItem("user", JSON.stringify(data));
        // Điều hướng sang trang Home
        navigate("/");
        // Nếu không dùng React Router thì dùng:
        // window.location.href = "/home";
      } else {
        setOtpError(data.error || "Login thất bại");
      }
    } catch (err) {
      setOtpError("Lỗi kết nối");
    } finally {
      setLoginLoading(false);
    }
  };

  // Show/hide password
  const handleShowPassword = (e) => {
    setShowPassword(e.target.checked);
  };

  return (
    <>
      {!showOtpBox && (
        <div className="mezon-login-box" id="login-box">
          <div className="mezon-logo">
            <img src="Logo-ncc.jpg" alt="NCC Logo" />
          </div>
          <button className="mezon-login-btn" id="mezon-login-btn" onClick={handleMezonLogin}>
            <img src="mezon.png" alt="Mezon" /> Login With Mezon
          </button>
        </div>
      )}

      {showOtpBox && (
        <div className="mezon-otp-box" id="otp-box" style={{ display: "flex" }}>
          <button
            id="back-btn"
            style={{
              position: "absolute",
              left: 12,
              top: 12,
              background: "transparent",
              border: "none",
              color: "#a5b4fc",
              fontSize: "2.5rem",
              cursor: "pointer",
              padding: "2px 12px",
              zIndex: 2,
              lineHeight: 1,
            }}
            onClick={handleBack}
          >
            &#8592;
          </button>
          <div className="mezon-otp-content" style={{ position: "relative" }}>
            <h2 className="mezon-otp-title">Log in to Mezon account</h2>
            <div className="mezon-otp-desc">So glad to meet you again!</div>
            <label className="mezon-otp-label" htmlFor="otp-email">
              Enter your email to login
            </label>
            <input
              className="mezon-otp-input"
              id="otp-email"
              type="email"
              placeholder="Email address"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {showPasswordArea && (
              <div id="password-area">
                <label className="mezon-otp-label" htmlFor="otp-pass">
                  Password
                </label>
                <input
                  className="mezon-otp-input"
                  id="otp-pass"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  autoComplete="current-password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                />
                <div
                  style={{
                    margin: "6px 0 12px 2px",
                    display: "flex",
                    alignItems: "center",
                    maxWidth: 320,
                    marginLeft: "auto",
                    marginRight: "auto",
                  }}
                >
                  <input
                    type="checkbox"
                    id="show-pass-chk"
                    style={{ marginRight: 7 }}
                    checked={showPassword}
                    onChange={handleShowPassword}
                  />
                  <label
                    htmlFor="show-pass-chk"
                    style={{
                      fontSize: "1rem",
                      color: "#fff",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                  >
                    Show password
                  </label>
                </div>
              </div>
            )}
            {!showPasswordArea && (
              <button
                className="mezon-otp-btn"
                id="send-otp-btn"
                disabled={!email || !email.includes("@") || sendOtpLoading}
                onClick={handleSendOtp}
                style={{
                  background: !email || !email.includes("@") ? "#888" : "#71028d",
                  cursor: !email || !email.includes("@") ? "not-allowed" : "pointer",
                }}
              >
                {sendOtpLoading ? "Sending…" : "Send OTP"}
              </button>
            )}
            {showPasswordArea && (
              <button
                className="mezon-otp-btn"
                id="login-btn"
                style={{
                  display: "",
                  background: "#71028d",
                  cursor: "pointer",
                }}
                onClick={handleLogin}
                disabled={loginLoading}
              >
                {loginLoading ? "Logging in…" : "Login"}
              </button>
            )}
            <div id="otp-error" style={{ color: "#fbb", marginTop: 8, minHeight: 20 }}>
              {otpError}
            </div>
            <div
              style={{
                marginTop: 18,
                color: "#d1d5db",
                fontSize: "0.98rem",
                textAlign: "center",
              }}
            >
              {showOtpLink && (
                <span id="otp-link-row">
                  Password hasn't been set yet?{" "}
                  <a
                    href="#"
                    className="mezon-otp-link"
                    id="switch-to-otp"
                    style={{ color: "#a5b4fc", display: "inline" }}
                    onClick={handleSwitchToOtp}
                  >
                    Login with OTP
                  </a>
                </span>
              )}
              {showPassLink && (
                <span id="pass-link-row">
                  Already have a password?{" "}
                  <a
                    href="#"
                    className="mezon-otp-link"
                    id="switch-to-pass"
                    style={{ color: "#a5b4fc", display: "inline" }}
                    onClick={handleSwitchToPass}
                  >
                    Login with Email &amp; Password
                  </a>
                </span>
              )}
            </div>
          </div>
          <div className="mezon-otp-qr">
            <img
              src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=mezon-login"
              alt="QR Code"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
