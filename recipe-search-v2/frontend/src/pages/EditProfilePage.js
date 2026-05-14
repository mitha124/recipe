import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCamera, FaUser } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { userAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const EditProfilePage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [name,    setName]    = useState('');
  const [bio,     setBio]     = useState('');
  const [imgFile, setImgFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setPreview(user.profileImage || '');
    }
  }, [user]);

  const handleImage = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB');
    setImgFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name is required');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('bio', bio);
      if (imgFile) fd.append('profileImage', imgFile);

      const { data } = await userAPI.updateProfile(fd);
      // Update auth context with new user data
      toast.success('✅ Profile updated successfully!');
      navigate(`/profile/${data.user._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - 66px)', padding: '40px 16px' }}>
      <div className="form-container" style={{ maxWidth: 520 }}>

        <h1 className="form-title">Edit Profile</h1>
        <p className="form-subtitle">Update your profile information</p>

        <form onSubmit={handleSubmit}>
          {/* Profile Image */}
          <div className="form-group" style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--gray-light)', border: '3px solid var(--border)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {preview
                  ? <img src={preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <FaUser size={36} color="var(--gray)" />
                }
              </div>
              <label htmlFor="profileImg"
                style={{ position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid white' }}>
                <FaCamera size={13} color="white" />
              </label>
              <input id="profileImg" type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
            </div>
            <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--gray)' }}>Click camera icon to change photo</div>
          </div>

          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text" className="form-input"
              value={name} onChange={e => setName(e.target.value)}
              placeholder="Your name" required
            />
          </div>

          {/* Bio */}
          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea
              className="form-textarea"
              value={bio} onChange={e => setBio(e.target.value)}
              placeholder="Tell others about yourself and your cooking style..."
              rows={3}
              style={{ minHeight: 90 }}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Saving...' : '✅ Save Changes'}
          </button>

          <a href="/notifications" className="btn btn-outline btn-full" style={{ marginTop: 10, display:'flex', alignItems:'center', justifyContent:'center', gap:8, textDecoration:'none' }}>🔔 Notification Settings</a>
          <button type="button" className="btn btn-outline btn-full" style={{ marginTop: 10 }}
            onClick={() => navigate(`/profile/${user?._id}`)}>
            Cancel
          </button>
          <div style={{ marginTop: 20, padding: '14px 18px', background: 'var(--primary-pale)', borderRadius: 12, textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--dark)', marginBottom: 6 }}>🔔 Notification Settings</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--gray)', marginBottom: 10 }}>Control when you receive daily cooking reminders</div>
            <a href='/profile/notification-settings' className='btn btn-outline btn-sm' style={{ textDecoration: 'none' }}>⚙️ Manage Notifications</a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfilePage;
