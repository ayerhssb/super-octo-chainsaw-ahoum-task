import React, { useState, useEffect } from 'react';
import api from '../api/client';
import SessionCard from '../components/SessionCard';
import { FaSearch, FaLeaf, FaSun, FaMoon, FaStar } from 'react-icons/fa';

const categories = [
  { id: 'all', name: 'All', icon: <FaStar /> },
  { id: 'meditation', name: 'Meditation', icon: <FaMoon /> },
  { id: 'yoga', name: 'Yoga', icon: <FaSun /> },
  { id: 'healing', name: 'Healing', icon: <FaLeaf /> },
];

const Home = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchSessions();
  }, [activeCategory]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      let url = '/api/sessions/';
      if (activeCategory !== 'all') {
        url += `?category=${activeCategory}`;
      }
      const response = await api.get(url);
      setSessions(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSessions = sessions.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content animate-fade">
          <h1 className="hero-title">Elevate Your <span className="text-gold">Spirit</span></h1>
          <p className="hero-subtitle">
            Discover a marketplace of transformative experiences. Meditation, 
            yoga, and healing sessions led by world-class creators.
          </p>
          <div className="hero-search glass">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search for sessions, mentors..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="hero-visual">
          <div className="orb orb-gold"></div>
          <div className="orb orb-blue"></div>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="catalog-section">
        <div className="catalog-header">
          <h2 className="section-title">Explore Catalog</h2>
          <div className="category-pills">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`pill ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.icon} <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="shimmer-grid">
              {[1, 2, 3, 4].map(i => <div key={i} className="shimmer-card glass"></div>)}
            </div>
          </div>
        ) : (
          <div className="sessions-grid">
            {filteredSessions.length > 0 ? (
              filteredSessions.map(session => (
                <SessionCard key={session.id} session={session} />
              ))
            ) : (
              <div className="no-results glass">
                <h3>No sessions found</h3>
                <p>Try adjusting your search or category filter.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
