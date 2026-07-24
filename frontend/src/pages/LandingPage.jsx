import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { HeartPulse, Phone, Calendar, Play, Stethoscope, ShieldCheck, Clock, UserCheck, ArrowRight, Heart, Activity } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const handleBookNow = () => {
    navigate('/login');
  };

  return (
    <div className="public-layout">
      {/* Top Header */}
      <header className="public-header">
        <Link to="/" className="logo-container">
          <HeartPulse size={28} className="logo-accent" />
          <span className="logo-text">CareSync <span style={{ fontWeight: 400, fontSize: '15px', color: 'var(--text-secondary)' }}>Hospital</span></span>
        </Link>

        <nav className="public-nav">
          <a href="#home" className="public-nav-link active">Home</a>
          <a href="#about" className="public-nav-link">About Us</a>
          <a href="#services" className="public-nav-link">Services</a>
          <a href="#doctors" className="public-nav-link">Doctors</a>
          <a href="#departments" className="public-nav-link">Departments</a>
          <a href="#contact" className="public-nav-link">Contact Us</a>
        </nav>

        <div className="public-header-actions">
          <a href="tel:+11234567890" className="contact-phone-badge">
            <Phone size={18} />
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', fontWeight: 500 }}>24/7 Emergency</span>
              <span>+1 (123) 456-7890</span>
            </div>
          </a>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/login')} style={{ padding: '8px 16px', fontSize: '13px' }}>
            Sign In
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/register')} style={{ padding: '8px 16px', fontSize: '13px' }}>
            Portal Sign Up
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-text-content">
          <h1 className="hero-title">Your Health, <br />Our Priority</h1>
          <p className="hero-subtitle">
            Compassionate care. Advanced technology. Better health for a better tomorrow. At CareSync, we deliver premium clinical solutions tailored to you.
          </p>
          <div className="hero-buttons" style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={handleBookNow} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} />
              <span>Book Appointment</span>
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/register')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Portal Sign Up</span>
            </button>
          </div>
        </div>

        <div className="hero-image-container">
          <img 
            src="/hospital.png" 
            alt="CareSync Hospital Building" 
            className="hero-image"
          />
          <div className="hero-image-badge">
            <div style={{ backgroundColor: 'var(--success-glow)', color: 'var(--success)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Accredited Facility</strong>
              <span>Level 1 Trauma Care Center</span>
            </div>
          </div>
        </div>
      </section>

      {/* Services Showcase Section */}
      <section className="public-services-section" id="services">
        <div className="services-section-header">
          <h2 className="services-section-title">Our Specialty Clinics & Services</h2>
          <p className="services-section-desc">
            CareSync Hospital provides state-of-the-art clinical solutions backed by top medical professionals and advanced diagnostic telemetry.
          </p>
        </div>

        <div className="services-showcase-grid">
          <div className="service-showcase-card">
            <div className="service-showcase-icon" style={{ backgroundColor: 'var(--danger-glow)', color: 'var(--danger)' }}>
              <Heart size={24} />
            </div>
            <h3 className="service-showcase-title">Cardiology Clinic</h3>
            <p className="service-showcase-desc">
              Expert diagnostics, continuous telemetry tracking, and personalized heart surgery solutions.
            </p>
            <span className="service-showcase-link">Learn More <ArrowRight size={12} /></span>
          </div>

          <div className="service-showcase-card">
            <div className="service-showcase-icon" style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)' }}>
              <Activity size={24} />
            </div>
            <h3 className="service-showcase-title">Neurology Center</h3>
            <p className="service-showcase-desc">
              Advanced brain scans, neuro-critical ward options, and treatments for nervous system conditions.
            </p>
            <span className="service-showcase-link">Learn More <ArrowRight size={12} /></span>
          </div>

          <div className="service-showcase-card">
            <div className="service-showcase-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
              <Stethoscope size={24} />
            </div>
            <h3 className="service-showcase-title">Pediatric Care</h3>
            <p className="service-showcase-desc">
              Compassionate childcare, pediatric oncology clinics, vaccinations, and neonatal monitoring.
            </p>
            <span className="service-showcase-link">Learn More <ArrowRight size={12} /></span>
          </div>

          <div className="service-showcase-card">
            <div className="service-showcase-icon" style={{ backgroundColor: 'var(--info-glow)', color: 'var(--info)' }}>
              <ShieldCheck size={24} />
            </div>
            <h3 className="service-showcase-title">Trauma Emergency</h3>
            <p className="service-showcase-desc">
              24/7 immediate clinical check-ins, fully-equipped ICU beds, and instant doctor dispatch.
            </p>
            <span className="service-showcase-link">Learn More <ArrowRight size={12} /></span>
          </div>
        </div>
      </section>

      {/* Bottom Features Banner */}
      <section className="showcase-banner">
        <div className="showcase-card">
          <div className="showcase-icon-box">
            <Stethoscope size={22} />
          </div>
          <div>
            <h4 className="showcase-card-title">Expert Doctors</h4>
            <p className="showcase-card-desc">Top specialists providing premium healthcare consultations.</p>
          </div>
        </div>

        <div className="showcase-card">
          <div className="showcase-icon-box">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h4 className="showcase-card-title">Advanced Care</h4>
            <p className="showcase-card-desc">State-of-the-art diagnostic facilities and labs.</p>
          </div>
        </div>

        <div className="showcase-card">
          <div className="showcase-icon-box">
            <Clock size={22} />
          </div>
          <div>
            <h4 className="showcase-card-title">24/7 Services</h4>
            <p className="showcase-card-desc">Round-the-clock intensive and emergency ward access.</p>
          </div>
        </div>

        <div className="showcase-card">
          <div className="showcase-icon-box">
            <UserCheck size={22} />
          </div>
          <div>
            <h4 className="showcase-card-title">Patient First</h4>
            <p className="showcase-card-desc">Compassionate, personalized treatment index.</p>
          </div>
        </div>
      </section>

      {/* Public Footer */}
      <footer className="public-footer" id="contact">
        <div className="footer-top">
          <div>
            <span className="footer-logo-text">CareSync</span>
            <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '6px', maxWidth: '300px' }}>
              Smarter hospital patient coordination and clinical records administration.
            </p>
          </div>
          <div className="footer-links">
            <a href="#home" className="footer-link">Home</a>
            <a href="#about" className="footer-link">About Us</a>
            <a href="#services" className="footer-link">Services</a>
            <a href="#doctors" className="footer-link">Doctors</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} CareSync Hospital. All rights reserved.</span>
          <span>Emergency hotline: +1 (123) 456-7890 | 120 Main Entrance Blvd, Medical District</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
