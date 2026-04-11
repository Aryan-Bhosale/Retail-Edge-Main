import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "animate.css"; // Ensure this is installed
import "../style/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const [staffOpen, setStaffOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const handleLogout = () => {
    if (window.confirm("Do you want to logout?")) {
      localStorage.clear();
      toast.success("Logout Successfully");
      navigate("/Login");
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark fixed-top shadow-lg animate__animated animate__fadeInDown">
      <div className="container-fluid px-4">
        <Link className="navbar-brand fw-bold text-primary fs-4 brand-hover" to="/">
          <span className="text-white">Retail</span>Edge
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center gap-2">
            
            <li className="nav-item">
              <Link className="nav-link underline-link" to="/Home">Home</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link underline-link" to="/Addproduct">Inventory</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link underline-link" to="/Report">Reports</Link>
            </li>

            {/* STAFF DROPDOWN */}
            <li
              className={`nav-item dropdown ${staffOpen ? "show" : ""}`}
              onMouseEnter={() => window.innerWidth >= 992 && setStaffOpen(true)}
              onMouseLeave={() => window.innerWidth >= 992 && setStaffOpen(false)}
            >
              <button
                className="nav-link dropdown-toggle btn btn-link text-white underline-link"
                onClick={() => setStaffOpen(!staffOpen)}
              >
                Staff
              </button>
              <ul className={`dropdown-menu dropdown-animate ${staffOpen ? "show" : ""}`}>
                <li>
                  <button className="dropdown-item" onClick={() => navigate("/Registration")}>
                    <i className="fa-solid fa-user-plus me-2 text-primary"></i> Add Staff
                  </button>
                </li>
                <li>
                  <button className="dropdown-item" onClick={() => navigate("/ManageStaff")}>
                    <i className="fa-solid fa-users-gear me-2 text-success"></i> Manage Staff
                  </button>
                </li>
              </ul>
            </li>

            {/* ADMIN DROPDOWN */}
            <li
              className={`nav-item dropdown ${adminOpen ? "show" : ""}`}
              onMouseEnter={() => window.innerWidth >= 992 && setAdminOpen(true)}
              onMouseLeave={() => window.innerWidth >= 992 && setAdminOpen(false)}
            >
              <button
                className="nav-link dropdown-toggle btn btn-link d-flex align-items-center text-white profile-pill"
                onClick={() => setAdminOpen(!adminOpen)}
              >
                <img
                  src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                  alt="Admin"
                  width="30"
                  height="30"
                  className="rounded-circle me-2 border border-primary"
                />
                Admin
              </button>

              <ul className={`dropdown-menu dropdown-menu-end dropdown-animate ${adminOpen ? "show" : ""}`}>
                <li>
                  <button className="dropdown-item" onClick={() => navigate("/ManageAdmin")}>
                    <i className="fa-solid fa-gear me-2 text-secondary"></i> Settings
                  </button>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button className="dropdown-item text-danger" onClick={handleLogout}>
                    <i className="fa-solid fa-right-from-bracket me-2"></i> Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;