import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Home = () => {
  const navigate = useNavigate();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const user = localStorage.getItem("User");
    if (!user) navigate("/");
    else fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [salesRes, productRes] = await Promise.all([
        axios.get("https://retail-edge-1ek4.onrender.com/api/sales"),
        axios.get("https://retail-edge-1ek4.onrender.com/api/products"),
      ]);
      setSales(salesRes.data);
      setProducts(productRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const totalRevenue = sales.reduce((sum, s) => sum + (s.total || 0), 0);

  // Locked Light Theme Palette
  const theme = {
    bg: "#f8fafc",
    card: "rgba(255, 255, 255, 0.9)",
    text: "#1e293b",
    subtext: "#64748b",
    border: "rgba(0, 0, 0, 0.05)",
    hero: "radial-gradient(circle at top right, #e0e7ff, #f8fafc)"
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
        
        body { 
          background: ${theme.bg}; 
          color: ${theme.text};
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .glass-card {
          background: ${theme.card};
          backdrop-filter: blur(10px);
          border: 1px solid ${theme.border};
          border-radius: 24px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
          transition: transform 0.3s ease;
        }

        .hero-gradient {
          background: ${theme.hero};
          padding: 100px 0 60px;
        }

        .stat-value {
          background: linear-gradient(to right, #6366f1, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          font-weight: 800;
        }

        .text-secondary-custom {
          color: ${theme.subtext} !important;
        }
      `}</style>

      <Navbar />

      {/* Hero Section */}
      <section className="hero-gradient text-center">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-3 py-2 mb-3">
              Retail Edge
            </span>
            <h1 className="display-4 fw-bold mb-4 text-dark">
              Intelligence Behind Your <br />
              <span className="stat-value">Retail Empire</span>
            </h1>
            <p className="lead text-secondary-custom mx-auto mb-5" style={{ maxWidth: '600px' }}>
              Real-time insights and automated inventory management.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container py-4">
        {/* KPI Section */}
        <div className="row g-4 mb-5">
          {[
            { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}` },
            { label: "Products Catalog", value: products.length },
            { label: "Total Sales", value: sales.length },
          ].map((kpi, idx) => (
            <div className="col-md-4" key={idx}>
              <motion.div 
                whileHover={{ y: -5 }}
                className="glass-card p-4 text-center"
              >
                <h6 className="text-secondary-custom text-uppercase small fw-bold">{kpi.label}</h6>
                <h2 className="stat-value display-6 mb-0">{kpi.value}</h2>
              </motion.div>
            </div>
          ))}
        </div>

        {/* Analytics & Features Grid */}
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="glass-card p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0">Stock Inventory</h4>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={products.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" stroke={theme.subtext} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke={theme.subtext} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      borderColor: '#e2e8f0',
                      borderRadius: '12px',
                      color: theme.text
                    }}
                  />
                  <Bar dataKey="quantity" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={35} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4 h-100">
              {[
                { title: "Smart Billing", icon: "💳", color: "bg-warning", desc: "Process payments" },
                { title: "Inventory", icon: "📦", color: "bg-info", desc: "Live stock tracking" }
              ].map((item, idx) => (
                <motion.div 
                  key={idx}
                  whileHover={{ x: 10 }}
                  className="glass-card p-3 d-flex align-items-center shadow-sm"
                  style={{ cursor: 'pointer' }}
                >
                  <div className={`${item.color} bg-opacity-20 p-3 rounded-4 me-3 fs-4`}>{item.icon}</div>
                  <div>
                    <h6 className="mb-0 fw-bold">{item.title}</h6>
                    <small className="text-secondary-custom">{item.desc}</small>
                  </div>
                </motion.div>
              ))}
              
              <div className="glass-card p-4 mt-auto" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', color: 'white' }}>
                <h6 className="fw-bold">Resources</h6>
                <p className="small text-white text-opacity-75">Check our documentation for advanced settings.</p>
                <button className="btn btn-light btn-sm w-100 rounded-pill fw-bold">Open Docs</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;