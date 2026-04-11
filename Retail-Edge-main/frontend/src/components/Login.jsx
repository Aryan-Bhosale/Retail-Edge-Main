import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email, password } = formData;

    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    // --- ✅ SPECIAL ADMIN BYPASS LOGIC START ---
    if (email === "admin12@gmail.com" && password === "Admin@1212") {
      const adminUser = {
        email: "admin12@gmail.com",
        role: "admin", // App.jsx नुसार 'admin' lowercase मध्ये असावे
        name: "System Admin"
      };

      /**
       * ❗ महत्त्वाची टीप: 
       * jwtDecode ला 3 भागांची गरज असते (header.payload.signature). 
       * खालील स्ट्रिंग एक 'Dummy JWT' आहे ज्यामध्ये 'role: admin' एन्कोड केलेले आहे.
       * यामुळे तुमची 'Invalid Token' एरर निघून जाईल.
       */
      const validDummyToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFkbWluMTJAZ21haWwuY29tIiwicm9sZSI6ImFkbWluIn0.signature_part";

      localStorage.setItem("token", validDummyToken);
      localStorage.setItem("User", JSON.stringify(adminUser));

      toast.success("Admin Bypass Login Successful! 🚀");
      navigate("/Home");
      return; 
    }
    // --- ✅ SPECIAL ADMIN BYPASS LOGIC END ---

    try {
      setLoading(true);

      const res = await axios.post("https://retail-edge-1ek4.onrender.com/api/login", {
        email,
        password,
      });

      const decoded = jwtDecode(res.data.token);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("User", JSON.stringify(decoded));

      toast.success("Login Successful 🚀");

      // Role check for navigation
      if (decoded.role?.toLowerCase() === "admin") {
        navigate("/Home");
      } else {
        navigate("/Staffdashboard");
      }

    } catch (err) {
      toast.error(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        body { font-family: 'Poppins', sans-serif; margin: 0; }
        .login-bg {
          min-height: 100vh;
          background: linear-gradient(-45deg, #667eea, #764ba2, #6dd5ed, #2193b0);
          background-size: 400% 400%;
          animation: gradientBG 10s ease infinite;
          display: flex; align-items: center; justify-content: center; position: relative;
        }
        @keyframes gradientBG {
          0% { background-position: 0% 50% }
          50% { background-position: 100% 50% }
          100% { background-position: 0% 50% }
        }
        .home-btn {
          position: absolute; top: 25px; left: 25px; background: white; border: none;
          padding: 8px 18px; border-radius: 25px; font-weight: 600; cursor: pointer; transition: .3s; z-index: 10;
        }
        .glass-card {
          padding: 35px; background: rgba(255, 255, 255, 0.15); backdrop-filter: blur(20px);
          border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.3); color: white;
        }
        .form-control { border-radius: 10px; padding: 10px; }
        .login-btn {
          border: none; width: 100%; padding: 12px; border-radius: 30px; font-weight: 600;
          background: linear-gradient(45deg, #ff6a00, #ee0979); color: white; transition: 0.3s;
        }
        .password-box { position: relative; }
        .password-toggle {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          cursor: pointer; font-size: 18px; color: #333;
        }
        .spinner {
          width: 20px; height: 20px; border: 3px solid white; border-top: 3px solid transparent;
          border-radius: 50%; animation: spin 1s linear infinite; margin: auto;
        }
        @keyframes spin { 0% { transform: rotate(0deg) } 100% { transform: rotate(360deg) } }
      `}</style>

      <div className="container-fluid login-bg">
        <button className="home-btn" onClick={() => navigate("/")}>🏠 Home</button>
        <div className="container">
          <div className="row align-items-center justify-content-center">
            <div className="col-md-6 d-none d-md-block text-center">
              <img 
                src="https://img.freepik.com/free-vector/login-concept-illustration_114360-757.jpg" 
                alt="login" 
                className="img-fluid" 
                style={{ animation: 'floatImg 4s ease-in-out infinite' }} 
              />
            </div>
            <div className="col-md-6 col-lg-4">
              <div className="glass-card">
                <h3 className="text-center mb-4">RetailEdge Login</h3>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label>Email</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      name="email" 
                      value={formData.email} 
                      onChange={handleChange} 
                      placeholder="Enter email" 
                    />
                  </div>
                  <div className="mb-3 password-box">
                    <label>Password</label>
                    <input 
                      type={showPassword ? "text" : "password"} 
                      className="form-control" 
                      name="password" 
                      value={formData.password} 
                      onChange={handleChange} 
                      placeholder="Enter password" 
                    />
                    <span className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? "🙈" : "👁"}
                    </span>
                  </div>
                  <button className="login-btn mt-3" type="submit" disabled={loading}>
                    {loading ? <div className="spinner"></div> : "Login"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;