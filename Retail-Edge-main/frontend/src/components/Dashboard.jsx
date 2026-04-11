import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();

  const featureRef = useRef(null);
  const aboutRef = useRef(null);
  const statsRef = useRef(null);
  const supportRef = useRef(null);

  const [showTop, setShowTop] = useState(false);

  const scrollToFeatures = () =>
    featureRef.current.scrollIntoView({ behavior: "smooth" });

  const scrollToAbout = () =>
    aboutRef.current.scrollIntoView({ behavior: "smooth" });

  const scrollToStats = () =>
    statsRef.current.scrollIntoView({ behavior: "smooth" });

  const scrollToSupport = () =>
    supportRef.current.scrollIntoView({ behavior: "smooth" });

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowTop(true);
      } else {
        setShowTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    { title: "Inventory Control", desc: "Track and manage products easily.", icon: "📦" },
    { title: "Smart Billing", desc: "Generate invoices instantly.", icon: "💳" },
    { title: "Staff Management", desc: "Manage employee access.", icon: "👨‍💼" },
    { title: "Stock Alerts", desc: "Get notified for low stock.", icon: "⚠️" },
    { title: "Live Analytics", desc: "Monitor business performance.", icon: "📊" },
    { title: "Sales Reports", desc: "Track daily and monthly revenue.", icon: "📈" }
  ];

  return (
    <>
      <style>{`

body{
margin:0;
font-family:'Poppins',sans-serif;
background:#0f172a;
color:white;
overflow-x:hidden;
}

.bg-gradient{
position:fixed;
width:100%;
height:100%;
background:
radial-gradient(circle at 20% 30%, #7c3aed33, transparent 40%),
radial-gradient(circle at 80% 70%, #06b6d433, transparent 40%),
radial-gradient(circle at 60% 10%, #ec489933, transparent 40%);
z-index:-2;
}

.navbar{
backdrop-filter:blur(12px);
background:rgba(255,255,255,0.05);
border-bottom:1px solid rgba(255,255,255,0.1);
padding:15px 0;
}

.brand{
font-weight:700;
font-size:1.5rem;
background:linear-gradient(90deg,#7c3aed,#ec4899,#06b6d4);
-webkit-background-clip:text;
-webkit-text-fill-color:transparent;
}

.hero{
padding:150px 0 100px;
}

.hero h1{
font-size:3rem;
font-weight:700;
background:linear-gradient(90deg,#7c3aed,#06b6d4,#ec4899);
-webkit-background-clip:text;
-webkit-text-fill-color:transparent;
}

.hero-img{
width:80%;
animation:floatHero 4s ease-in-out infinite;
}

@keyframes floatHero{
0%{transform:translateY(0)}
50%{transform:translateY(-20px)}
100%{transform:translateY(0)}
}

.btn-main{
background:linear-gradient(45deg,#7c3aed,#ec4899);
border:none;
padding:10px 25px;
border-radius:30px;
color:white;
font-weight:600;
}

.btn-outline{
border:1px solid rgba(255,255,255,.3);
padding:10px 25px;
border-radius:30px;
color:white;
background:transparent;
}

.features{
padding:120px 0;
}

.feature-card{
background:rgba(255,255,255,.05);
border:1px solid rgba(255,255,255,.08);
border-radius:18px;
padding:40px;
text-align:center;
transition:.4s;
}

.feature-card:hover{
transform:translateY(-10px) scale(1.05);
box-shadow:0 20px 40px rgba(0,0,0,.4);
}

.about{
padding:100px 0;
}

.about img{
width:90%;
border-radius:15px;
}

.stats{
padding:100px 0;
text-align:center;
background:rgba(255,255,255,0.03);
}

.support{
padding:100px 0;
}

.footer{
text-align:center;
padding:40px 0;
color:#94a3b8;
border-top:1px solid rgba(255,255,255,.1);
}

.scrollTopBtn{
position:fixed;
bottom:30px;
right:30px;
width:50px;
height:50px;
border-radius:50%;
border:none;
background:linear-gradient(45deg,#7c3aed,#ec4899);
color:white;
font-size:22px;
display:flex;
align-items:center;
justify-content:center;
cursor:pointer;
box-shadow:0 10px 25px rgba(0,0,0,0.4);
transition:.3s;
z-index:999;
}

.scrollTopBtn:hover{
transform:scale(1.1);
}

      `}</style>

      <div className="bg-gradient"></div>

      {/* NAVBAR */}

      <nav className="navbar fixed-top">
        <div className="container d-flex justify-content-between align-items-center">

          <div className="brand">RetailEdge</div>

          <div className="d-flex gap-3">

            <button className="btn-outline" onClick={scrollToFeatures}>Features</button>
            <button className="btn-outline" onClick={scrollToAbout}>About Us</button>
            <button className="btn-outline" onClick={scrollToStats}>Statistics</button>
            <button className="btn-outline" onClick={scrollToSupport}>Help</button>

            <button className="btn-main" onClick={() => navigate("/login")}>
              Login
            </button>

          </div>

        </div>
      </nav>

      {/* HERO */}

      <section className="hero">
        <div className="container">
          <div className="row align-items-center">

            <div className="col-lg-6">
              <h1>Next-Gen Retail Management</h1>
              <p className="mt-3">
                Manage inventory, billing, and staff using a powerful retail dashboard.
              </p>

              <button className="btn-main mt-3" onClick={() => navigate("/login")}>
                Get Started
              </button>
            </div>

            <div className="col-lg-6 text-center">
              <img
                src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                alt="inventory"
                className="hero-img"
              />
            </div>

          </div>
        </div>
      </section>

      {/* FEATURES */}

      <section className="features" ref={featureRef}>
        <div className="container">

          <h2 className="text-center mb-5 fw-bold">Powerful Features</h2>

          <div className="row g-4">

            {features.map((f, i) => (
              <div className="col-md-4" key={i}>
                <div className="feature-card">
                  <div style={{ fontSize: "40px" }}>{f.icon}</div>
                  <h5 className="mt-3">{f.title}</h5>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}

          </div>

        </div>
      </section>

      {/* ABOUT */}

      <section className="about" ref={aboutRef}>
        <div className="container">

          <div className="row align-items-center">

            <div className="col-lg-6">
              <img
                src="https://t3.ftcdn.net/jpg/03/01/48/18/360_F_301481839_p4RvuPBeFTeNvDXyl2ez822gZhQ7ZWEF.jpg"
                alt="inventory"
              />
            </div>

            <div className="col-lg-6">
              <h2 className="fw-bold mb-3">About RetailEdge</h2>
              <p>
                RetailEdge helps store owners manage inventory, billing,
                staff operations and business analytics with one powerful
                dashboard system.
              </p>
              <p>
                Our platform simplifies retail management and helps
                businesses grow faster with smart technology.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* STATS */}

      <section className="stats" ref={statsRef}>
        <div className="container">

          <h2 className="fw-bold mb-5">Trusted by Retail Businesses</h2>

          <div className="row">

            <div className="col-md-4">
              <h1 className="text-info">500+</h1>
              <p>Retail Stores</p>
            </div>

            <div className="col-md-4">
              <h1 className="text-warning">10K+</h1>
              <p>Products Managed</p>
            </div>

            <div className="col-md-4">
              <h1 className="text-success">25K+</h1>
              <p>Sales Processed</p>
            </div>

          </div>

        </div>
      </section>

      {/* SUPPORT */}

      <section className="support" ref={supportRef}>
        <div className="container text-center">

          <h2 className="fw-bold mb-5">Need Help?</h2>

          <div className="row g-4">

            <div className="col-md-4">
              <div className="feature-card">
                <h4>Customer Support</h4>
                <p>Our support team is available anytime.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="feature-card">
                <h4>Documentation</h4>
                <p>Step-by-step guides to use the platform.</p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="feature-card">
                <h4>Live Chat</h4>
                <p>Quick help from our support team.</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* SCROLL TO TOP BUTTON */}

      {showTop && (
        <button className="scrollTopBtn" onClick={scrollToTop}>
          ↑
        </button>
      )}

      {/* FOOTER */}

      <div className="footer">
        © 2026 <strong>RetailEdge</strong> Retail Management Platform
      </div>

    </>
  );
};

export default Dashboard;