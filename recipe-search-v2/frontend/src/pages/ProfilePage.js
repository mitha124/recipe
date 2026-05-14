import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaEdit, FaUtensils, FaCalendarAlt, FaUser, FaHeart, FaEye, FaBell } from 'react-icons/fa';
import { userAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/Recipe/RecipeCard';

const ProfilePage = () => {
  const { id } = useParams();
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const [profile,  setProfile]  = useState(null);
  const [recipes,  setRecipes]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [activeTab, setActiveTab] = useState('recipes');

  const isOwn = me?._id === id;

  useEffect(() => {
    userAPI.getProfile(id)
      .then(({ data }) => { setProfile(data.user); setRecipes(data.recipes); })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!profile) return null;

  const joined  = new Date(profile.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long' });
  const totalLikes = recipes.reduce((sum, r) => sum + (r.likes?.length || 0), 0);
  const totalViews = recipes.reduce((sum, r) => sum + (r.views || 0), 0);

  return (
    <div>
      {/* ── PROFILE HERO ── */}
      <div style={{
        background: 'linear-gradient(135deg, #7b1818 0%, #c0392b 100%)',
        color: 'white', padding: '0 0 0 0', position: 'relative'
      }}>
        {/* Cover strip */}
        <div style={{ height: 120, background: 'linear-gradient(135deg, #5a0e0e, #7b1818)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.07, backgroundImage: 'repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)', backgroundSize: '20px 20px' }} />
        </div>

        {/* Profile info row */}
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px 32px', position: 'relative' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', display: 'inline-block', marginTop: -55 }}>
            <div style={{ width: 110, height: 110, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: '4px solid white', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
              {profile.profileImage
                ? <img src={profile.profileImage} alt={profile.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <FaUser size={44} color="rgba(255,255,255,0.8)" />
              }
            </div>
          </div>

          {/* Edit buttons - top right */}
          {isOwn && (
            <div style={{ position: 'absolute', top: 16, right: 24, display: 'flex', gap: 8 }}>
              <Link to="/notifications" className="btn btn-white btn-sm">
                <FaBell /> Notifications
              </Link>
              <Link to="/profile/edit" className="btn btn-white btn-sm">
                <FaEdit /> Edit Profile
              </Link>
            </div>
          )}

          {/* Name & bio */}
          <div style={{ marginTop: 12 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 900, marginBottom: 4 }}>
              {profile.name}
            </h1>
            {profile.bio
              ? <p style={{ opacity: 0.85, fontSize: '0.95rem', marginBottom: 14, maxWidth: 520 }}>{profile.bio}</p>
              : isOwn && <p style={{ opacity: 0.6, fontSize: '0.88rem', marginBottom: 14, fontStyle: 'italic' }}>Add a bio to tell people about yourself →</p>
            }
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: '0.85rem', opacity: 0.8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><FaCalendarAlt size={11} /> Joined {joined}</span>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 0, marginTop: 20, background: 'rgba(255,255,255,0.12)', borderRadius: 12, overflow: 'hidden', maxWidth: 420 }}>
            {[
              { label: 'Recipes', value: recipes.length, icon: <FaUtensils size={14} /> },
              { label: 'Total Likes', value: totalLikes, icon: <FaHeart size={14} /> },
              { label: 'Total Views', value: totalViews, icon: <FaEye size={14} /> },
            ].map((s, i) => (
              <div key={s.label} style={{ flex: 1, padding: '12px 8px', textAlign: 'center', borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.2)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: 0.7, marginBottom: 2, fontSize: '0.75rem' }}>
                  {s.icon} {s.label}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900 }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── TABS ── */}
      <div style={{ background: 'white', borderBottom: '2px solid var(--border)', position: 'sticky', top: 66, zIndex: 10 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px', display: 'flex', gap: 0 }}>
          {['recipes'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: '14px 24px', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.92rem', color: activeTab === tab ? 'var(--primary)' : 'var(--gray)', borderBottom: activeTab === tab ? '3px solid var(--primary)' : '3px solid transparent', marginBottom: -2, transition: 'all 0.2s' }}>
              🍳 Recipes ({recipes.length})
            </button>
          ))}
          {isOwn && (
            <Link to="/recipes/create" className="btn btn-primary btn-sm"
              style={{ marginLeft: 'auto', alignSelf: 'center' }}>
              + Add Recipe
            </Link>
          )}
        </div>
      </div>

      {/* ── RECIPES ── */}
      <div className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          {recipes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-emoji">🍳</div>
              <h3 className="empty-title">{isOwn ? 'No recipes yet' : 'No recipes shared yet'}</h3>
              <p className="empty-text">
                {isOwn ? 'Share your first recipe with the community!' : 'This user has not shared any recipes yet.'}
              </p>
              {isOwn && (
                <Link to="/recipes/create" className="btn btn-primary">Create First Recipe</Link>
              )}
            </div>
          ) : (
            <div className="recipes-grid">
              {recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
