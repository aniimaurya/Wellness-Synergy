import { Link } from 'react-router-dom';
import { FaHome, FaDumbbell, FaAppleAlt, FaBrain, FaBullseye } from 'react-icons/fa';

function Sidebar() {
  return (
    <>
      <h5>Menu</h5>
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link className="nav-link" to="/dashboard">
            <FaHome className="me-2" /> Dashboard
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/fitness">
            <FaDumbbell className="me-2" /> Fitness
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/nutrition">
            <FaAppleAlt className="me-2" /> Nutrition
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/mental-health">
            <FaBrain className="me-2" /> Mental Health
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/goals">
            <FaBullseye className="me-2" /> Goals
          </Link>
        </li>
      </ul>
    </>
  );
}

export default Sidebar;
