import React from 'react';
import { 
  FaDownload, FaBook, FaUserCheck, FaSyncAlt, FaRunning, FaUtensils, FaSmile,
  FaBullseye, FaChartLine, FaTools, FaEnvelope, FaQuestionCircle, FaShieldAlt, FaLightbulb
} from 'react-icons/fa';

const DOC_DOWNLOAD_URL = '/docs/wellness-synergy-documentation.pdf'; // Adjust path as needed

function Documentation() {
  return (
    <div className="documentation-container container py-5">
      <div className="d-flex align-items-center mb-4">
        <h1 className="mb-0">Wellness Synergy: Documentation & User Guide</h1>
      </div>
      {/* Download Link */}
      {/* <div className="mb-4">
        <a
          className="btn btn-success btn-lg"
          href={DOC_DOWNLOAD_URL}
          download
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaDownload className="me-2" /> */}
          {/* Download Full Documentation (PDF) */}
        {/* </a> */}
      {/* </div> */}
      <hr />
      <h3>Table of Contents</h3>
      <ul>
        <li><a href="#introduction">Introduction</a></li>
        <li><a href="#getting-started">Getting Started</a></li>
        <li><a href="#account-management">Account Management</a></li>
        <li><a href="#dashboard-modules">Dashboard & Modules Overview</a></li>
        <li><a href="#faq">FAQ & Troubleshooting</a></li>
        <li><a href="#support">Contacting Support</a></li>
        <li><a href="#feedback">Submitting Feedback or Feature Requests</a></li>
        <li><a href="#security">Security & Privacy</a></li>
        <li><a href="#changelog">Changelog & Updates</a></li>
      </ul>
      <hr />
      <section id="introduction" className="mb-5">
        <h4><FaBook className="me-2" />Introduction</h4>
        <p>
          Wellness Synergy is your holistic wellness companion—track fitness, nutrition, mood, and health goals in one platform, with secure real-time Google Fit integration, automated recommendations, and a beautiful, interactive experience.
        </p>
      </section>
      <section id="getting-started" className="mb-5">
        <h4><FaUserCheck className="me-2" />Getting Started</h4>
        <ol>
          <li>Sign Up or log in (Google or email/password).</li>
          <li>Connect your Google Fit account for real-time health syncing.</li>
          <li>Access your dashboard to get started with tracking and recommendations.</li>
        </ol>
      </section>
      <section id="account-management" className="mb-5">
        <h4><FaTools className="me-2" />Account Management</h4>
        <ul>
          <li>Update profile, email, password, or avatar any time in settings.</li>
          <li>Manage connected devices and apps.</li>
          <li>Export or request deletion of your data through the account dashboard.</li>
        </ul>
      </section>
      <section id="dashboard-modules" className="mb-5">
        <h4><FaChartLine className="me-2" />Dashboard & Modules Overview</h4>
        <ul>
          <li><FaRunning className="me-1 text-success" /> Fitness Tracking: Sync with Google Fit, visualize activity trends, set goals.</li>
          <li><FaUtensils className="me-1 text-warning" /> Nutrition: Log meals, review macronutrients, receive AI diet suggestions.</li>
          <li><FaSmile className="me-1 text-info" /> Mental Wellness: Track mood, observe patterns, get relevant suggestions.</li>
          <li><FaBullseye className="me-1 text-primary" /> Goal Setting: Create, edit, and track progress on custom wellness goals.</li>
          <li><FaChartLine className="me-1 text-primary" /> Insights & AI: Get chart-based feedback, personalized tips, and health summaries by email.</li>
        </ul>
      </section>
      <section id="faq" className="mb-5">
        <h4><FaQuestionCircle className="me-2" />FAQ & Troubleshooting</h4>
        <ul>
          <li>Google Fit not syncing? Reconnect in profile settings and allow permissions.</li>
          <li>Dashboard not updating? Try logging out and back in or refreshing your browser.</li>
          <li>No notification emails? Check spam/junk, verify email in profile settings.</li>
          <li>See <a href="/HelpSupport.jsx">Help & Support</a> for additional FAQs or to submit new questions.</li>
        </ul>
      </section>
      <section id="support" className="mb-5">
        <h4><FaEnvelope className="me-2" />Contacting Support</h4>
        <p>
          You can contact our support team any time by using the Contact Support form in the app, emailing <a href="mailto:wellnesssynergy.app@gmail.com">wellnesssynergy.app@gmail.com</a>, or starting a live chat from the dashboard.
        </p>
        <p>
          For urgent issues, please include as much detail as possible about your problem, screenshots, and device/browser information.
        </p>
      </section>
      <section id="feedback" className="mb-5">
        <h4><FaLightbulb className="me-2" />Submitting Feedback or Feature Requests</h4>
        <p>
          Select "Feature Request" via the Contact Support form or email feedback to <a href="mailto:wellnesssynergy.app@gmail.com">wellnesssynergy.app@gmail.com</a>. Suggestions are reviewed regularly and help shape future updates!
        </p>
      </section>
      <section id="security" className="mb-5">
        <h4><FaShieldAlt className="me-2" />Security & Privacy</h4>
        <ul>
          <li>All user data is encrypted in transit and at rest.</li>
          <li>OAuth2 and JWT provide industry-standard secure authentication.</li>
          <li>Your health data is never shared with third parties.</li>
          <li>You may request an export or deletion of your data at any time.</li>
        </ul>
      </section>
      <section id="changelog" className="mb-5">
        <h4><FaSyncAlt className="me-2" />Changelog & Updates</h4>
        <p>
          Visit the <a href="/changelog">Release Notes</a> page for details on all new features, bug fixes, and major updates. Subscribe to release notifications in your user profile.
        </p>
      </section>
    </div>
  );
}

export default Documentation;
