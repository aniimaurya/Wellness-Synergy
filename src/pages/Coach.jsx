import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaGraduationCap, 
  FaDumbbell, 
  FaAppleAlt, 
  FaBrain, 
  FaPlay, 
  FaSearch,
  FaStar,
  FaUsers,
  FaClock,
  FaTimes,
  FaWeight,
  FaCarrot,
  FaYinYang
} from 'react-icons/fa';
import { useTheme } from '../contexts/ThemeContext';

// YouTube Video Player Component
const YouTubePlayer = ({ youtubeId, title, description, onClose }) => {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="video-player-overlay" onClick={onClose}>
      <div className="video-player-container" onClick={(e) => e.stopPropagation()}>
        <button className="video-close-btn" onClick={onClose}>
          <FaTimes />
        </button>
        
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&controls=1&modestbranding=1&rel=0`}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
        
        <div className="video-info">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
};

// Enhanced Featured Card Component
const FeaturedCard = ({ resource, onClick }) => {
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'fitness': return <FaDumbbell />;
      case 'nutrition': return <FaAppleAlt />;
      case 'mental': return <FaBrain />;
      default: return <FaGraduationCap />;
    }
  };

  const handlePlayClick = (e) => {
    e.stopPropagation();
    if (resource.youtubeId === 'REPLACE_WITH_YOUTUBE_ID') {
      alert(`Please add YouTube video ID for: ${resource.title}`);
    } else {
      setShowVideoPlayer(true);
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <>
      <motion.div
        className="featured-card"
        whileHover={{ y: -5 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onClick(resource)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Video Preview with Thumbnail */}
        <div className="featured-video-preview">
          {!imageError ? (
            <img 
              src={resource.thumbnailUrl} 
              alt={resource.title}
              className="video-thumbnail"
              onError={handleImageError}
            />
          ) : (
            <div className="video-thumbnail-fallback">
              <div className="fallback-icon">
                {getCategoryIcon(resource.category)}
              </div>
              <div className="fallback-text">{resource.type}</div>
            </div>
          )}
          <div className="video-overlay">
            <button className="play-button" onClick={handlePlayClick}>
              <FaPlay />
            </button>
          </div>
          <div className="video-duration">{resource.duration}</div>
        </div>
        
        {/* Card Content */}
        <div className="featured-card-content">
          <div className="card-header">
            <h4 className="card-title">{resource.title}</h4>
            <p className="card-description">{resource.description}</p>
          </div>
          
          <div className="card-footer">
            <div className="card-category">
              {getCategoryIcon(resource.category)}
              <span>{resource.category}</span>
            </div>
            <div className="card-rating">
              <FaStar className="rating-star" />
              <span>{resource.rating}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* YouTube Video Player Modal */}
      {showVideoPlayer && (
        <YouTubePlayer
          youtubeId={resource.youtubeId}
          title={resource.title}
          description={resource.description}
          onClose={() => setShowVideoPlayer(false)}
        />
      )}
    </>
  );
};

// Category Filter Component
const CategoryFilter = ({ categories, activeCategory, onCategoryChange }) => {
  return (
    <div className="category-section">
      <div className="category-filter">
        {categories.map((category) => (
          <motion.button
            key={category.id}
            className={`filter-btn ${activeCategory === category.id ? 'active' : ''}`}
            onClick={() => onCategoryChange(category.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="filter-icon">{category.icon}</span>
            <span>{category.name}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

function Coach() {
  const { theme } = useTheme();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResource, setSelectedResource] = useState(null);

  const categories = [
    { id: 'all', name: 'All Resources', icon: <FaGraduationCap />, count: 30 },
    { id: 'fitness', name: 'Fitness', icon: <FaDumbbell />, count: 10 },
    { id: 'nutrition', name: 'Nutrition', icon: <FaAppleAlt />, count: 10 },
    { id: 'mental', name: 'Mental Health', icon: <FaBrain />, count: 10 }
  ];

  // MENTAL WELLNESS RESOURCES (10 Items) - Updated with YouTube thumbnails
  const mentalWellnessResources = [
    {
      id: 1,
      category: 'mental',
      type: 'Meditation',
      title: 'Stress Relief Meditation',
      description: 'Guided meditation session to reduce stress and promote calm.',
      duration: '20 min',
      youtubeId: 'MIr3RsUWrdo',
      thumbnailUrl: `https://img.youtube.com/vi/MIr3RsUWrdo/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1867,
      rating: 4.8,
      tags: ['Meditation', 'Stress Relief', 'Calm'],
      featured: true
    },
    {
      id: 2,
      category: 'mental',
      type: 'Breathing Exercise',
      title: 'Calming Breath Techniques',
      description: 'Simple breathing exercises for instant calm and focus.',
      duration: '10 min',
      youtubeId: 'LiUnFJ8P4gM',
      thumbnailUrl: `https://img.youtube.com/vi/LiUnFJ8P4gM/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1234,
      rating: 4.7,
      tags: ['Breathing', 'Calm', 'Focus'],
      featured: true
    },
    {
      id: 3,
      category: 'mental',
      type: 'Sleep Guide',
      title: 'Better Sleep Habits',
      description: 'Evidence-based strategies for improving sleep quality.',
      duration: '14 min',
      youtubeId: 'K3eS4jr2pIo',
      thumbnailUrl: `https://img.youtube.com/vi/K3eS4jr2pIo/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1456,
      rating: 4.9,
      tags: ['Sleep', 'Habits', 'Rest'],
      featured: true
    },
    {
      id: 4,
      category: 'mental',
      type: 'Mindfulness',
      title: 'Daily Mindfulness Practice',
      description: 'Simple mindfulness exercises for everyday awareness.',
      duration: '4 min',
      youtubeId: 'bLpChrgS0AY',
      thumbnailUrl: `https://img.youtube.com/vi/bLpChrgS0AY/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 2089,
      rating: 4.6,
      tags: ['Mindfulness', 'Daily Practice', 'Awareness']
    },
    {
      id: 5,
      category: 'mental',
      type: 'Anxiety Management',
      title: 'Anxiety Relief Techniques',
      description: 'Practical techniques for managing anxiety in daily life.',
      duration: '7 min',
      youtubeId: 'FpiWSFcL3-c',
      thumbnailUrl: `https://img.youtube.com/vi/FpiWSFcL3-c/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1789,
      rating: 4.5,
      tags: ['Anxiety', 'Stress Management', 'Coping'],
      featured: true
    },
    {
      id: 6,
      category: 'mental',
      type: 'Self-Care',
      title: 'Self-Care Routine Building',
      description: 'Creating a sustainable self-care routine for mental wellness.',
      duration: '9 min',
      youtubeId: 'JBzOozHKVp4',
      thumbnailUrl: `https://img.youtube.com/vi/JBzOozHKVp4/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1567,
      rating: 4.7,
      tags: ['Self-Care', 'Routine', 'Wellness']
    },
    {
      id: 7,
      category: 'mental',
      type: 'Emotional Wellness',
      title: 'Emotional Intelligence Building',
      description: 'Developing emotional intelligence for better relationships.',
      duration: '4 min',
      youtubeId: 'Fkg_uhb_2tA',
      thumbnailUrl: `https://img.youtube.com/vi/Fkg_uhb_2tA/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1345,
      rating: 4.6,
      tags: ['Emotional Intelligence', 'Relationships', 'Growth']
    },
    {
      id: 8,
      category: 'mental',
      type: 'Productivity',
      title: 'Mindful Productivity',
      description: 'Balancing productivity with mental wellness and mindfulness.',
      duration: '19 min',
      youtubeId: 'SICS6j784-w',
      thumbnailUrl: `https://img.youtube.com/vi/SICS6j784-w/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1890,
      rating: 4.4,
      tags: ['Productivity', 'Mindfulness', 'Balance']
    },
    {
      id: 9,
      category: 'mental',
      type: 'Gratitude Practice',
      title: 'Daily Gratitude Meditation',
      description: 'Cultivating gratitude for improved mental health and happiness.',
      duration: '3 min',
      youtubeId: '-9KLB2HI9BI',
      thumbnailUrl: `https://img.youtube.com/vi/-9KLB2HI9BI/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1678,
      rating: 4.8,
      tags: ['Gratitude', 'Happiness', 'Meditation']
    },
    {
      id: 10,
      category: 'mental',
      type: 'Resilience Building',
      title: 'Building Mental Resilience',
      description: 'Strategies to build resilience and cope with life challenges.',
      duration: '10 min',
      youtubeId: 'VNCL1glwyOI',
      thumbnailUrl: `https://img.youtube.com/vi/VNCL1glwyOI/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1456,
      rating: 4.9,
      tags: ['Resilience', 'Mental Strength', 'Coping'],
      featured: true
    }
  ];

  // NUTRITION RESOURCES (10 Items) - Updated with YouTube thumbnails
  const nutritionResources = [
    {
      id: 11,
      category: 'nutrition',
      type: 'Meal Prep',
      title: 'Weekly Meal Prep Guide',
      description: 'Complete guide to preparing healthy meals for the entire week.',
      duration: '20 min',
      youtubeId: 'GPGUfh-Xb9A',
      thumbnailUrl: `https://img.youtube.com/vi/GPGUfh-Xb9A/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 3247,
      rating: 4.6,
      tags: ['Meal Prep', 'Planning', 'Weekly'],
      featured: true
    },
    {
      id: 12,
      category: 'nutrition',
      type: 'Smoothie Recipe',
      title: 'Protein Power Smoothies',
      description: 'High-protein smoothie recipes for post-workout recovery.',
      duration: '5 min',
      youtubeId: 'lL-nXfqeYxY',
      thumbnailUrl: `https://img.youtube.com/vi/lL-nXfqeYxY/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1823,
      rating: 4.4,
      tags: ['Smoothie', 'Protein', 'Recovery'],
      featured: true
    },
    {
      id: 13,
      category: 'nutrition',
      type: 'Healthy Cooking',
      title: 'Indian Spices for Health',
      description: 'Traditional Indian spices and their amazing health benefits.',
      duration: '5 min',
      youtubeId: 'IIn2Yz0NTWc',
      thumbnailUrl: `https://img.youtube.com/vi/IIn2Yz0NTWc/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 967,
      rating: 4.3,
      tags: ['Indian Spices', 'Traditional', 'Health'],
      featured: true
    },
    {
      id: 14,
      category: 'nutrition',
      type: 'Weight Management',
      title: 'Healthy Weight Loss Foods',
      description: 'Science-based foods that support healthy weight management.',
      duration: '5 min',
      youtubeId: 'uBoQJkNEx-M',
      thumbnailUrl: `https://img.youtube.com/vi/uBoQJkNEx-M/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 2341,
      rating: 4.5,
      tags: ['Weight Loss', 'Science-Based', 'Healthy']
    },
    {
      id: 15,
      category: 'nutrition',
      type: 'Budget Meals',
      title: 'Healthy on a Budget',
      description: 'Nutritious meal ideas that are affordable for everyone.',
      duration: '9 min',
      youtubeId: '5jc1NGlnYQk',
      thumbnailUrl: `https://img.youtube.com/vi/5jc1NGlnYQk/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 2876,
      rating: 4.7,
      tags: ['Budget', 'Affordable', 'Students'],
      featured: true
    },
    {
      id: 16,
      category: 'nutrition',
      type: 'Gut Health',
      title: 'Foods for Digestive Health',
      description: 'Probiotic and prebiotic foods for optimal gut health.',
      duration: '7 min',
      youtubeId: 'vLJvCTIcUVw',
      thumbnailUrl: `https://img.youtube.com/vi/vLJvCTIcUVw/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1543,
      rating: 4.8,
      tags: ['Gut Health', 'Probiotics', 'Digestive']
    },
    {
      id: 17,
      category: 'nutrition',
      type: 'Hydration',
      title: 'Detox Waters & Herbal Teas',
      description: 'Natural detox drinks using herbs and fruits.',
      duration: '4 min',
      youtubeId: 'tmp8-7vLrDE',
      thumbnailUrl: `https://img.youtube.com/vi/tmp8-7vLrDE/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1987,
      rating: 4.6,
      tags: ['Detox', 'Hydration', 'Herbal']
    },
    {
      id: 18,
      category: 'nutrition',
      type: 'Plant-Based',
      title: 'Vegan Protein Sources',
      description: 'Complete guide to plant-based protein for vegans.',
      duration: '8 min',
      youtubeId: '2OAfDXdnieY',
      thumbnailUrl: `https://img.youtube.com/vi/2OAfDXdnieY/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1456,
      rating: 4.7,
      tags: ['Vegan', 'Plant-Based', 'Protein']
    },
    {
      id: 19,
      category: 'nutrition',
      type: 'Breakfast Ideas',
      title: 'Healthy Indian Breakfast',
      description: 'Traditional and modern healthy Indian breakfast recipes.',
      duration: '17 min',
      youtubeId: 'zL2uFVUJ3uo',
      thumbnailUrl: `https://img.youtube.com/vi/zL2uFVUJ3uo/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 2134,
      rating: 4.5,
      tags: ['Breakfast', 'Indian', 'Traditional']
    },
    {
      id: 20,
      category: 'nutrition',
      type: 'Macro Nutrition',
      title: 'Understanding Macronutrients',
      description: 'Learn about proteins, carbs, and fats for optimal health.',
      duration: '10 min',
      youtubeId: 'Dup-K8Qs5UI',
      thumbnailUrl: `https://img.youtube.com/vi/Dup-K8Qs5UI/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1678,
      rating: 4.8,
      tags: ['Macros', 'Education', 'Nutrition']
    }
  ];


  // FITNESS RESOURCES (10 Items) - Updated with YouTube thumbnails
  const fitnessResources = [
    {
      id: 21,
      category: 'fitness',
      type: 'HIIT Workout',
      title: 'Full Body HIIT Training',
      description: 'High-intensity interval training for maximum fat burn and muscle building.',
      duration: '20 min',
      youtubeId: '-hSma-BRzoo',
      thumbnailUrl: `https://img.youtube.com/vi/-hSma-BRzoo/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1247,
      rating: 4.8,
      tags: ['HIIT', 'Full Body', 'Fat Burn'],
      featured: true
    },
    {
      id: 22,
      category: 'fitness',
      type: 'Strength Training',
      title: 'Beginner Strength Circuit',
      description: 'Perfect introduction to strength training with bodyweight exercises.',
      duration: '25 min',
      youtubeId: 'C7-xW9mRNiI',
      thumbnailUrl: `https://img.youtube.com/vi/C7-xW9mRNiI/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 892,
      rating: 4.6,
      tags: ['Strength', 'Beginner', 'Bodyweight'],
      featured: true
    },
    {
      id: 23,
      category: 'fitness',
      type: 'Cardio Workout',
      title: 'Dance Cardio Blast',
      description: 'Fun dance-based cardio workout to boost your mood and fitness.',
      duration: '30 min',
      youtubeId: 'RFfbZV3bwys',
      thumbnailUrl: `https://img.youtube.com/vi/RFfbZV3bwys/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 2156,
      rating: 4.7,
      tags: ['Dance', 'Cardio', 'Fun'],
      featured: true
    },
    {
      id: 24,
      category: 'fitness',
      type: 'Yoga Flow',
      title: 'Morning Yoga Sequence',
      description: 'Gentle yoga flow to energize your morning and improve flexibility.',
      duration: '15 min',
      youtubeId: 'UoHk0DHHGyQ',
      thumbnailUrl: `https://img.youtube.com/vi/UoHk0DHHGyQ/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 1504,
      rating: 4.5,
      tags: ['Yoga', 'Morning', 'Flexibility']
    },
    {
      id: 25,
      category: 'fitness',
      type: 'Core Workout',
      title: 'Abs & Core Strengthening',
      description: 'Targeted core workout to build strength and stability.',
      duration: '10 min',
      youtubeId: '1HegMTiTIDQ',
      thumbnailUrl: `https://img.youtube.com/vi/1HegMTiTIDQ/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1834,
      rating: 4.9,
      tags: ['Core', 'Abs', 'Strength'],
      featured: true
    },
    {
      id: 26,
      category: 'fitness',
      type: 'Stretching',
      title: 'Full Body Stretch Routine',
      description: 'Comprehensive stretching routine for flexibility and recovery.',
      duration: '10 min',
      youtubeId: 't2jel6q1GRk',
      thumbnailUrl: `https://img.youtube.com/vi/t2jel6q1GRk/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 2341,
      rating: 4.7,
      tags: ['Stretching', 'Flexibility', 'Recovery']
    },
    {
      id: 27,
      category: 'fitness',
      type: 'Pilates',
      title: 'Pilates for Beginners',
      description: 'Introduction to Pilates focusing on core strength and posture.',
      duration: '20 min',
      youtubeId: 'Zma_7kh-FGA',
      thumbnailUrl: `https://img.youtube.com/vi/Zma_7kh-FGA/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 3456,
      rating: 4.8,
      tags: ['Pilates', 'Core', 'Posture']
    },
    {
      id: 28,
      category: 'fitness',
      type: 'Functional Training',
      title: 'Functional Movement Patterns',
      description: 'Essential movements for daily life strength and mobility.',
      duration: '5 min',
      youtubeId: 'eEultb1HAQ4',
      thumbnailUrl: `https://img.youtube.com/vi/eEultb1HAQ4/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1678,
      rating: 4.6,
      tags: ['Functional', 'Mobility', 'Daily Life']
    },
    {
      id: 29,
      category: 'fitness',
      type: 'Lower Body',
      title: 'Leg & Glute Workout',
      description: 'Targeted lower body workout for stronger legs and glutes.',
      duration: '15 min',
      youtubeId: '1IQGtcv3eRY',
      thumbnailUrl: `https://img.youtube.com/vi/1IQGtcv3eRY/maxresdefault.jpg`,
      difficulty: 'Intermediate',
      participants: 1456,
      rating: 4.7,
      tags: ['Lower Body', 'Legs', 'Glutes']
    },
    {
      id: 30,
      category: 'fitness',
      type: 'Recovery',
      title: 'Active Recovery Session',
      description: 'Gentle movement and mobility work for rest days.',
      duration: '15 min',
      youtubeId: 'wuWW5j54qEk',
      thumbnailUrl: `https://img.youtube.com/vi/wuWW5j54qEk/maxresdefault.jpg`,
      difficulty: 'Beginner',
      participants: 987,
      rating: 4.5,
      tags: ['Recovery', 'Mobility', 'Rest Day']
    }
  ];

  
  

  // Combine all resources
  const allResources = [
    ...fitnessResources,
    ...nutritionResources,
    ...mentalWellnessResources
  ];

  const filteredResources = allResources.filter(resource => {
    const matchesCategory = activeCategory === 'all' || resource.category === activeCategory;
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleResourceClick = (resource) => {
    setSelectedResource(resource);
    console.log('Selected resource:', resource);
  };

  return (
    <div className="coach-page">
      {/* Single Header Card - Dashboard Style */}
      <motion.div
        className="coach-header-card"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="header-image">
          <div className="header-content">
            <h1>Your Wellness Coach</h1>
            <p>Discover personalized resources, workouts, nutrition guides, and mental health practices to support your complete wellness journey.</p>
          </div>
        </div>
      </motion.div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-container">
          <div className="search-input-wrapper">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search resources, workouts, recipes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <CategoryFilter
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {/* Featured Section */}
      <div className="featured-section">
        <h2 className="section-title">Featured Resources</h2>
        <div className="featured-grid">
          <AnimatePresence>
            {filteredResources.map((resource, index) => (
              <FeaturedCard
                key={resource.id}
                resource={resource}
                onClick={handleResourceClick}
              />
            ))}
          </AnimatePresence>
        </div>
        
        {filteredResources.length === 0 && (
          <div className="empty-state">
            <FaSearch className="empty-icon" />
            <h3>No resources found</h3>
            <p>Try adjusting your search terms or category filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Coach;
