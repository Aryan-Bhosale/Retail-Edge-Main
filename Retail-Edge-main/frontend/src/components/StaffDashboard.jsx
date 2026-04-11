import React, { useEffect, useState } from "react";
import axios from "axios";
import StaffNavbar from "./StaffNavbar";
// Import Recharts components
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

const StaffDashboard = () => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, salesRes] = await Promise.all([
          axios.get("https://retail-edge-1ek4.onrender.com/api/products"),
          axios.get("https://retail-edge-1ek4.onrender.com/api/sales"),
        ]);
        
        const productsData = prodRes.data || [];
        const salesData = salesRes.data || [];
        
        // Calculate Revenue
        const revenue = salesData.reduce((sum, s) => sum + (s.total || 0), 0);

        // Format data for Chart (Grouping by date)
        const last7Days = salesData.slice(-7).map(sale => ({
          name: new Date(sale.createdAt || sale.date).toLocaleDateString('en-US', { weekday: 'short' }),
          revenue: sale.total || 0,
        }));

        setProducts(productsData);
        setSales(salesData);
        setTotalRevenue(revenue);
        setChartData(last7Days);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard-wrapper">
      <StaffNavbar />

      <main className="container-fluid px-lg-5 py-5">
        {/* Header Section */}
        <header className="mb-5 animate-fade-in">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
            <div>
              <h4 className="text-uppercase tracking-widest text-primary fw-bold mb-1" style={{ fontSize: '0.9rem' }}>
                System Terminal
              </h4>
              <h1 className="display-5 fw-800 text-white">
                Staff <span className="text-gradient">Dashboard</span> 💎
              </h1>
            </div>
            <div className="text-white text-lg-end max-w-md">
              <span className="badge bg-white-10 text-white border-1-white me-2">LIVE</span>
              <small>Syncing with main-net...</small>
            </div>
          </div>
        </header>

        {/* Bento Grid Layout */}
        <div className="bento-grid">
          
          {/* 1. Main Revenue Card */}
          <div className="bento-item bento-main shadow-lg">
            <div className="bento-content">
              <h6 className="text-white-50 text-uppercase fw-bold small mb-4">Total Revenue</h6>
              <h2 className="display-4 fw-bold text-white mb-2">₹{totalRevenue.toLocaleString()}</h2>
              <div className="d-flex align-items-center gap-2 text-success">
                <span className="badge bg-success-soft text-success">↑ 12%</span>
                <span className="small text-white-50">Global Performance</span>
              </div>
            </div>
            <div className="revenue-visual-hint"></div>
          </div>

          {/* 2. SALES ACTIVITY CHART (New!) */}
          <div className="bento-item bento-chart shadow-lg">
            <h6 className="text-white-50 text-uppercase fw-bold small mb-4">Activity (Last 7 Sales)</h6>
            <div style={{ width: '100%', height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '10px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#6366f1" 
                    fillOpacity={1} 
                    fill="url(#colorRev)" 
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Small Stats */}
          <div className="bento-item bento-stats">
            <h6 className="text-white-50 text-uppercase fw-bold small mb-3">Inventory</h6>
            <h3 className="fw-bold text-white mb-0">{products.length}</h3>
            <p className="small text-white">Items Online</p>
          </div>

          <div className="bento-item bento-stats">
            <h6 className="text-white-50 text-uppercase fw-bold small mb-3">Orders</h6>
            <h3 className="fw-bold text-white mb-0">{sales.length}</h3>
            <p className="small text-white">Total Bills</p>
          </div>

          {/* 4. Visual Media */}
          <div className="bento-item bento-visual p-0 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80"
              alt="Data visualization"
              className="w-100 h-100 object-fit-cover hover-scale"
            />
            <div className="visual-overlay"></div>
          </div>

          {/* 5. Quick Actions */}
          <div className="bento-item bento-features">
            <h5 className="text-white fw-bold mb-4">Operations</h5>
            <div className="op-list">
              <div className="op-item">
                <div className="op-icon bg-blue-soft text-blue">⚡</div>
                <span className="text-white-50 small">Inventory Billing</span>
              </div>
              <div className="op-item mt-3">
                <div className="op-icon bg-purple-soft text-purple">📦</div>
                <span className="text-white-50 small">Stock Optimization</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      <footer className="footer py-4 mt-5">
        <div className="container text-center">
          <p className="text-white small mb-0">
            &copy; {new Date().getFullYear()} <span className="text-white fw-bold">Retail Edge</span>. 
            Retail Managament Platform
          </p>
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');

        .dashboard-wrapper {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background-color: #050505;
          min-height: 100vh;
          color: #ffffff;
        }

        .text-gradient {
          background: linear-gradient(90deg, #6366f1, #a855f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* Bento Grid Architecture */
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-template-rows: repeat(2, 280px);
          gap: 20px;
        }

        .bento-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 30px;
          padding: 30px;
          transition: all 0.3s ease;
        }

        .bento-item:hover {
          border-color: rgba(99, 102, 241, 0.4);
          background: rgba(255, 255, 255, 0.04);
        }

        .bento-main { grid-column: span 2; }
        .bento-chart { grid-column: span 2; }
        .bento-stats { grid-column: span 1; }
        .bento-visual { grid-column: span 1; position: relative; }
        .bento-features { grid-column: span 1; }

        /* Chart Styling */
        .recharts-cartesian-grid-horizontal line, 
        .recharts-cartesian-grid-vertical line {
          stroke: rgba(255,255,255,0.05);
        }

        /* Helpers */
        .bg-white-10 { background: rgba(255,255,255,0.1); }
        .border-1-white { border: 1px solid rgba(255,255,255,0.2); }
        .bg-success-soft { background: rgba(34, 197, 94, 0.1); padding: 4px 10px; border-radius: 8px; font-weight: 800; font-size: 0.7rem;}
        
        .op-item { display: flex; align-items: center; gap: 15px; }
        .op-icon { 
          width: 35px; height: 35px; border-radius: 10px; 
          display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,0.05);
        }

        .visual-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(0deg, #050505 0%, transparent 100%);
        }

        .hover-scale { transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1); }
        .bento-item:hover .hover-scale { transform: scale(1.15); }

        @media (max-width: 1200px) {
          .bento-grid { grid-template-columns: repeat(2, 1fr); grid-template-rows: auto; }
          .bento-main, .bento-chart { grid-column: span 2; }
        }

        @media (max-width: 768px) {
          .bento-grid { grid-template-columns: 1fr; }
          .bento-main, .bento-chart, .bento-stats, .bento-visual, .bento-features { grid-column: span 1; }
          .display-5 { font-size: 2.2rem; }
        }
      `}</style>
    </div>
  );
};

export default StaffDashboard;