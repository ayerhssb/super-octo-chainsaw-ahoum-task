import React from 'react';
import { Link } from 'react-router-dom';
import { FaRegClock, FaCalendarAlt, FaTag } from 'react-icons/fa';

const SessionCard = ({ session }) => {
  const {
    id,
    title,
    creator_details,
    category,
    price,
    duration,
    date,
    image,
    available_spots
  } = session;

  return (
    <div className="session-card glass animate-fade">
      <div className="card-image-wrap">
        <img src={image || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'} alt={title} className="card-image" />
        <div className="card-category">
          <FaTag className="icon-xs" /> {category}
        </div>
      </div>
      
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        <p className="card-creator">by {creator_details?.username || 'Mentor'}</p>
        
        <div className="card-meta">
          <span><FaCalendarAlt /> {date}</span>
          <span><FaRegClock /> {duration} min</span>
        </div>
        
        <div className="card-footer">
          <div className="card-price">
            {parseFloat(price) === 0 ? 'Free' : `$${price}`}
          </div>
          {available_spots > 0 ? (
            <Link to={`/sessions/${id}`} className="btn-gold-sm">View Session</Link>
          ) : (
            <span className="sold-out">Sold Out</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SessionCard;
