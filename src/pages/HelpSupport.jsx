import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaQuestionCircle, 
  FaEnvelope, 
  FaBook, 
  FaChevronDown,
  FaChevronUp,
  FaComments,
  FaSearch,
  FaHeadset,
  FaPaperPlane,
  FaTicketAlt,
  FaThumbsUp
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../contexts/AuthContext';

/**
 * FAQ Item Component -- Receives the helpful handler as a prop.
 */
const FAQItem = ({ faq, isOpen, onClick, onHelpful }) => (
  <motion.div
    className="faq-item"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div 
      className={`faq-question ${isOpen ? 'active' : ''}`}
      onClick={onClick}
    >
      <h6>{faq.question}</h6>
      <div className="faq-meta">
        <small className="text-muted me-2">{faq.views} views</small>
        {isOpen ? <FaChevronUp /> : <FaChevronDown />}
      </div>
    </div>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="faq-answer"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <p>{faq.answer}</p>
          <div className="faq-actions">
            <button 
              className="btn btn-sm btn-outline-success"
              onClick={e => {
                e.stopPropagation();
                onHelpful(faq.id);
              }}
            >
              <FaThumbsUp className="me-1" />
              Helpful ({faq.helpful})
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

/**
 * SupportCard component for Quick Actions.
 */
const SupportCard = ({ icon, title, description, action, variant = 'primary' }) => (
  <motion.div
    className={`support-card support-card-${variant}`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    whileHover={{ y: -8 }}
  >
    <div className="support-card-icon">
      {icon}
    </div>
    <div className="support-card-content">
      <h5>{title}</h5>
      <p>{description}</p>
      {action}
    </div>
  </motion.div>
);

function HelpSupport() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFAQ, setOpenFAQ] = useState(null);
  const [faqs, setFAQs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [supportTickets, setSupportTickets] = useState([]);
  const [contactForm, setContactForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    category: 'general',
    message: '',
    priority: 'medium'
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Load FAQs and support tickets on mount
  useEffect(() => {
    fetchFAQs();
    fetchSupportTickets();
    // eslint-disable-next-line
  }, []);

  const fetchFAQs = async () => {
    try {
      const response = await axiosInstance.get('/users/faq');
      setFAQs(response.data.faqs);
    } catch (error) {
      console.error('Error fetching FAQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSupportTickets = async () => {
    try {
      const response = await axiosInstance.get('/users/support-tickets');
      setSupportTickets(response.data.tickets);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
    }
  };

  const handleFAQClick = async (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
    if (openFAQ !== index) {
      // Track FAQ view
      try {
        await axiosInstance.post(`/users/faq/${faqs[index].id}/view`);
      } catch (error) {
        console.error('Error tracking FAQ view:', error);
      }
    }
  };

  // Note: Moved and will pass down as prop
  const handleFAQHelpful = async (faqId) => {
    try {
      await axiosInstance.post(`/users/faq/${faqId}/helpful`);
      setMessage('Thank you for your feedback!');
      setTimeout(() => setMessage(''), 3000);

      // Update local state
      setFAQs(prev => prev.map(faq => 
        faq.id === faqId ? { ...faq, helpful: faq.helpful + 1 } : faq
      ));
    } catch (error) {
      console.error('Error marking FAQ as helpful:', error);
    }
  };

  const filteredFAQs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const response = await axiosInstance.post('/users/contact-support', contactForm);
      setMessage(response.data.message);
      setContactForm({
        name: user?.name || '',
        email: user?.email || '',
        subject: '',
        category: 'general',
        message: '',
        priority: 'medium'
      });
      fetchSupportTickets();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error sending message. Please try again.');
    } finally {
      setSubmitLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleFormChange = (e) => {
    setContactForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const openLiveChat = () => {
    alert('Live chat feature coming soon!');
  };

  const openEmailSupport = () => {
    window.location.href = `mailto:support@wellnesssynergy.com?subject=Support Request&body=Hi there,%0D%0A%0D%0AI need help with...`;
  };

  const openDocumentation = () => {
    window.open('/docs', '_blank');
  };

  return (
    <div className="dashboard-container">
      <motion.div
        className="page-header mb-5"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="page-title">
          Help & Support
        </h1>
        <p className="page-subtitle">Get help, find answers, and contact our support team</p>
      </motion.div>

      {/* Message Alert */}
      {message && (
        <motion.div 
          className={`alert ${message.includes('sent') || message.includes('Thank') ? 'alert-success' : 'alert-danger'} mb-4`}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {message}
        </motion.div>
      )}

      {/* Quick Actions */}
      <div className="dashboard-row mb-5">
        <SupportCard
          icon={<FaComments />}
          title="Live Chat"
          description="Get instant help from our support team"
          action={
            <button className="btn btn-primary btn-sm" onClick={openLiveChat}>
              <FaHeadset className="me-1" />
              Start Chat
            </button>
          }
          variant="primary"
        />
        <SupportCard
          icon={<FaEnvelope />}
          title="Email Support"
          description="Send us a detailed message"
          action={
            <button className="btn btn-outline-primary btn-sm" onClick={openEmailSupport}>
              <FaEnvelope className="me-1" />
              Send Email
            </button>
          }
          variant="secondary"
        />
        <SupportCard
          icon={<FaBook />}
          title="Documentation"
          description="Browse our comprehensive guides"
          action={
            <button className="btn btn-outline-primary btn-sm" onClick={openDocumentation}>
              <FaBook className="me-1" />
              View Docs
            </button>
          }
          variant="secondary"
        />
      </div>

      {/* Support Tickets Summary */}
      {supportTickets.length > 0 && (
        <motion.div
          className="support-tickets-summary mb-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="card-dashboard">
            <h5>
              <FaTicketAlt className="me-2" />
              Your Support Tickets
            </h5>
            <div className="tickets-list">
              {supportTickets.slice(0, 3).map((ticket, index) => (
                <div key={index} className="ticket-item">
                  <div className="ticket-info">
                    <h6>{ticket.subject}</h6>
                    <small className="text-muted">
                      {ticket.category} • {ticket.status} • {new Date(ticket.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                  <span className={`badge bg-${ticket.status === 'open' ? 'warning' : ticket.status === 'resolved' ? 'success' : 'info'}`}>
                    {ticket.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* FAQ Section */}
      <motion.div
        className="faq-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="section-header">
          <h3 className="section-title">
            <FaQuestionCircle className="me-2" />
            Frequently Asked Questions
          </h3>
        </div>

        <div className="faq-search mb-4">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="faq-list">
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading FAQs...</span>
              </div>
            </div>
          ) : (
            filteredFAQs.map((faq, index) => (
              <FAQItem
                key={faq.id}
                faq={faq}
                isOpen={openFAQ === index}
                onClick={() => handleFAQClick(index)}
                onHelpful={handleFAQHelpful} // <-- Pass as prop here!
              />
            ))
          )}
        </div>
      </motion.div>

      {/* Contact Form */}
      <motion.div
        className="contact-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <div className="section-header">
          <h3 className="section-title">
            <FaEnvelope className="me-2" />
            Contact Support
          </h3>
        </div>
        <div className="card-dashboard">
          <form onSubmit={handleContactSubmit} className="contact-form">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={contactForm.name}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  value={contactForm.email}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="col-md-8">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  name="subject"
                  value={contactForm.subject}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  name="category"
                  value={contactForm.category}
                  onChange={handleFormChange}
                >
                  <option value="general">General Question</option>
                  <option value="bug">Bug Report</option>
                  <option value="feature">Feature Request</option>
                  <option value="account">Account Issue</option>
                  <option value="sync">Sync Problems</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Priority</label>
                <select
                  className="form-control"
                  name="priority"
                  value={contactForm.priority}
                  onChange={handleFormChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Message</label>
                <textarea
                  className="form-control"
                  name="message"
                  value={contactForm.message}
                  onChange={handleFormChange}
                  rows="5"
                  placeholder="Please describe your issue or question in detail..."
                  required
                />
              </div>
              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitLoading}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary), #60a389)',
                    border: 'none',
                    borderRadius: '25px',
                    padding: '0.75rem 2rem',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(50, 83, 65, 0.3)'
                  }}
                >
                  {submitLoading ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <FaPaperPlane className="me-2" />
                      Send Message
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

export default HelpSupport;
