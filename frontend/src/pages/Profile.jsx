import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { toast } from 'react-hot-toast';
import { FaCamera, FaUserCircle, FaRocket } from 'react-icons/fa';

const Profile = () => {
  const { user, fetchUser, updateRole } = useAuth();
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || ''
  });
  const [uploading, setUploading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/api/profile/', formData);
      toast.success('Profile updated!');
      fetchUser();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('folder', 'avatars');

    setUploading(true);
    try {
      const response = await api.post('/api/uploads/', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, avatar: response.data.url });
      toast.success('Avatar uploaded!');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const toggleRole = async () => {
    const newRole = user.role === 'user' ? 'creator' : 'user';
    try {
      await updateRole(newRole);
      toast.success(`You are now a ${newRole}!`);
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  return (
    <div className="profile-page container animate-fade">
      <div className="profile-layout">
        <aside className="profile-sidebar glass">
          <div className="avatar-section">
            <div className="avatar-wrapper">
              {formData.avatar ? (
                <img src={formData.avatar} alt="Avatar" className="profile-img" />
              ) : (
                <FaUserCircle className="profile-img-placeholder" />
              )}
              <label className="avatar-label">
                <FaCamera />
                <input type="file" hidden onChange={handleAvatarUpload} disabled={uploading} />
              </label>
            </div>
            <h2>{user?.username}</h2>
            <p>{user?.email}</p>
          </div>

          <div className="role-switch glass-blue">
            <div className="role-info">
              <h4>Current Role: <span className="text-gold capitalize">{user?.role}</span></h4>
              <p>{user?.role === 'user' ? 'Upgrade to Creator to start hosting sessions.' : 'You are currently a session creator.'}</p>
            </div>
            <button onClick={toggleRole} className="btn-gold-sm mt-3 flex items-center gap-2">
              <FaRocket /> Switch to {user?.role === 'user' ? 'Creator' : 'User'}
            </button>
          </div>
        </aside>

        <main className="profile-main glass">
          <h3>Profile Settings</h3>
          <form onSubmit={handleUpdate} className="profile-form">
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea rows="4" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} placeholder="Tell us about yourself..."></textarea>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-gold">Update Profile</button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default Profile;
