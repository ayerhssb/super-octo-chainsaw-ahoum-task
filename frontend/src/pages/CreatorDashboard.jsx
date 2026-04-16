import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaChartLine, FaUsers } from 'react-icons/fa';

const CreatorDashboard = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', category: 'meditation',
    price: 0, duration: 60, date: '', time: '',
    max_participants: 10, image: '', location: 'Online'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sessRes, bookRes] = await Promise.all([
        api.get('/api/sessions/mine/'),
        api.get('/api/bookings/creator_bookings/')
      ]);
      setSessions(sessRes.data);
      setBookings(bookRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (session) => {
    setCurrentSession(session);
    setFormData(session);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session?')) return;
    try {
      await api.delete(`/api/sessions/${id}/`);
      toast.success('Session deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete session');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentSession) {
        await api.patch(`/api/sessions/${currentSession.id}/`, formData);
        toast.success('Session updated');
      } else {
        await api.post('/api/sessions/', formData);
        toast.success('Session created!');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to save session');
    }
  };

  const totalRevenue = bookings
    .filter(b => b.payment_status === 'paid')
    .reduce((acc, b) => acc + parseFloat(b.amount_paid), 0);

  return (
    <div className="creator-dashboard container animate-fade">
      <header className="dashboard-header flex justify-between items-center">
        <div>
          <h1>Creator Hub</h1>
          <p>Welcome back, {user?.username}. Manage your sessions and earnings.</p>
        </div>
        <button className="btn-gold" onClick={() => { setCurrentSession(null); setShowModal(true); }}>
          <FaPlus /> New Session
        </button>
      </header>

      {/* Stats Section */}
      <section className="stats-grid">
        <div className="stat-card glass">
          <FaChartLine className="stat-icon text-gold" />
          <div className="stat-info">
            <p>Total Revenue</p>
            <h3>${totalRevenue.toFixed(2)}</h3>
          </div>
        </div>
        <div className="stat-card glass">
          <FaUsers className="stat-icon text-blue" />
          <div className="stat-info">
            <p>Total Bookings</p>
            <h3>{bookings.length}</h3>
          </div>
        </div>
        <div className="stat-card glass">
          <FaStar className="stat-icon text-gold" />
          <div className="stat-info">
            <p>Active Sessions</p>
            <h3>{sessions.filter(s => s.status === 'active').length}</h3>
          </div>
        </div>
      </section>

      {/* Sessions Management */}
      <section className="manage-sessions">
        <h2 className="mb-4">Your Sessions</h2>
        <div className="sessions-list glass">
          {sessions.length > 0 ? (
            <div className="table-responsive">
              <table className="creator-table">
                <thead>
                  <tr>
                    <th>Session</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Spots</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map(s => (
                    <tr key={s.id}>
                      <td><strong>{s.title}</strong></td>
                      <td className="capitalize">{s.category}</td>
                      <td>${s.price}</td>
                      <td>{s.booked_count}/{s.max_participants}</td>
                      <td>{s.date}</td>
                      <td className="actions">
                        <button onClick={() => handleEdit(s)} className="text-blue mr-2"><FaEdit /></button>
                        <button onClick={() => handleDelete(s.id)} className="text-danger"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-4 text-center text-muted">No sessions created yet. Click "New Session" to start.</p>
          )}
        </div>
      </section>

      {/* Modal for Create/Edit */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass animate-fade">
            <h3>{currentSession ? 'Edit Session' : 'Create New Session'}</h3>
            <form onSubmit={handleSubmit} className="creator-form">
              <div className="form-group">
                <label>Title</label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option value="meditation">Meditation</option>
                    <option value="yoga">Yoga</option>
                    <option value="healing">Healing</option>
                    <option value="astrology">Astrology</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} required />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required></textarea>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-gold">Save Session</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatorDashboard;
