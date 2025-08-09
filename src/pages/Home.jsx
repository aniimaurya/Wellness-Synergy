import { Link } from 'react-router-dom';
import '../App.css';

function Home() {
  return (
    <div className="home-wrapper">
      <div className="glass-card text-center">
        <div className="mb-4">
          <img 
            src="/wellnessLogo.svg" 
            alt="Wellness Synergy Logo" 
            style={{ 
              width: '120px', 
              height: '120px', 
              objectFit: 'contain',
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))'
            }}
          />
        </div>
        <h1 className="display-5 fw-bold mb-3 logo-text-color">
          Wellness Synergy
        </h1>
        <p className="lead mb-4">
          Your path to wellness starts with a single mindful step.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/register" className="btn btn-outline-light ">Get Started</Link>
          <Link to="/login" className="btn btn-outline-light">Login</Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
