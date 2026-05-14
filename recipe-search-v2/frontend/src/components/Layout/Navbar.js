import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaTimes, FaUser, FaBell } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../utils/api';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showBell, setShowBell] = useState(false);
  const bellRef = useRef(null);

  // Fetch notifications every 60 seconds
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchNotifs = async () => {
      try {
        const { data } = await notificationAPI.getMy();
        setUnread(data.unread);
        setNotifications(data.notifications.slice(0, 6));
      } catch {}
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Close bell dropdown on outside click
  useEffect(() => {
    const handle = e => { if (bellRef.current && !bellRef.current.contains(e.target)) setShowBell(false); };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); setOpen(false); };

  const handleBellClick = async () => {
    setShowBell(!showBell);
    if (!showBell && unread > 0) {
      await notificationAPI.readAll();
      setUnread(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }
  };

  const handleNotifClick = async (notif) => {
    setShowBell(false);
    if (notif.recipe) navigate(`/recipes/${notif.recipe._id || notif.recipe}`);
  };

  const mealEmoji = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', system: '🔔' };
  const timeAgo = (date) => {
    const mins = Math.floor((Date.now() - new Date(date)) / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs/24)}d ago`;
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={() => setOpen(false)}>
          🍽️ Recipe<span>Share</span>
        </Link>

        <button className="mobile-menu-btn" onClick={() => setOpen(!open)}>
          {open ? <FaTimes /> : <FaBars />}
        </button>

        <ul className={`navbar-links ${open ? 'open' : ''}`}>
          <li><NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink></li>
          <li><NavLink to="/recipes" onClick={() => setOpen(false)}>Recipes</NavLink></li>
          <li><NavLink to="/ingredient-search" onClick={() => setOpen(false)}>🔍 By Ingredients</NavLink></li>
          <li><NavLink to="/diet-recipe"       onClick={() => setOpen(false)}>🥗 Diet Recipes</NavLink></li>

          {isAuthenticated ? (
            <>
              <li>
                <NavLink to="/recipes/create" onClick={() => setOpen(false)}
                  style={{ background:'var(--primary)', color:'white', borderRadius:50, padding:'8px 16px' }}>
                  + Add Recipe
                </NavLink>
              </li>

              {/* 🔔 Notification Bell */}
              <li ref={bellRef} style={{ position:'relative' }}>
                <button onClick={handleBellClick}
                  style={{ background:'none', border:'none', cursor:'pointer', padding:'8px 12px', position:'relative', display:'flex', alignItems:'center' }}>
                  <FaBell size={18} color={unread > 0 ? 'var(--primary)' : 'var(--gray)'} />
                  {unread > 0 && (
                    <span style={{ position:'absolute', top:4, right:6, background:'var(--primary)', color:'white', borderRadius:'50%', width:18, height:18, fontSize:'0.65rem', fontWeight:900, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid white' }}>
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>

                {/* Dropdown */}
                {showBell && (
                  <div style={{ position:'absolute', top:'100%', right:0, width:320, background:'white', borderRadius:14, boxShadow:'0 8px 32px rgba(0,0,0,0.15)', border:'1.5px solid var(--border)', zIndex:200, overflow:'hidden' }}>
                    <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span style={{ fontWeight:800, fontSize:'0.9rem' }}>🔔 Notifications</span>
                      <Link to="/notifications" onClick={() => setShowBell(false)} style={{ fontSize:'0.78rem', color:'var(--primary)', fontWeight:700, textDecoration:'none' }}>View All</Link>
                    </div>
                    {notifications.length === 0 ? (
                      <div style={{ padding:'24px 16px', textAlign:'center', color:'var(--gray)', fontSize:'0.88rem' }}>
                        No notifications yet
                      </div>
                    ) : (
                      <div style={{ maxHeight:320, overflowY:'auto' }}>
                        {notifications.map(n => (
                          <div key={n._id} onClick={() => handleNotifClick(n)}
                            style={{ padding:'12px 16px', display:'flex', gap:10, cursor:'pointer', background: n.isRead ? 'white' : '#fff8f8', borderBottom:'1px solid var(--border)', transition:'background 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-pale)'}
                            onMouseLeave={e => e.currentTarget.style.background = n.isRead ? 'white' : '#fff8f8'}>
                            <div style={{ width:38, height:38, borderRadius:'50%', background:'var(--primary-pale)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', flexShrink:0 }}>
                              {mealEmoji[n.type]}
                            </div>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontWeight:700, fontSize:'0.82rem', color:'var(--dark)', marginBottom:2 }}>{n.title}</div>
                              <div style={{ fontSize:'0.78rem', color:'var(--gray)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{n.message}</div>
                              <div style={{ fontSize:'0.72rem', color:'var(--gray)', marginTop:2 }}>{timeAgo(n.createdAt)}</div>
                            </div>
                            {!n.isRead && <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--primary)', flexShrink:0, marginTop:4 }} />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </li>

              {/* Profile avatar */}
              <li>
                <Link to={`/profile/${user?._id}`} onClick={() => setOpen(false)}
                  style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 12px', borderRadius:50, color:'var(--gray)', textDecoration:'none', fontWeight:700 }}>
                  {user?.profileImage
                    ? <img src={user.profileImage} alt={user.name} style={{ width:30, height:30, borderRadius:'50%', objectFit:'cover', border:'2px solid var(--primary)' }} />
                    : <div style={{ width:30, height:30, borderRadius:'50%', background:'var(--primary-pale)', border:'2px solid var(--primary)', display:'flex', alignItems:'center', justifyContent:'center' }}><FaUser size={14} color="var(--primary)" /></div>
                  }
                  <span style={{ fontSize:'0.88rem' }}>{user?.name?.split(' ')[0]}</span>
                </Link>
              </li>
              <li>
                <button onClick={handleLogout}
                  style={{ background:'none', border:'2px solid var(--border)', cursor:'pointer', padding:'7px 16px', borderRadius:50, color:'var(--gray)', fontWeight:700, fontSize:'0.85rem', fontFamily:'var(--font-body)' }}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li><NavLink to="/login" onClick={() => setOpen(false)}>Login</NavLink></li>
              <li>
                <NavLink to="/register" onClick={() => setOpen(false)}
                  style={{ background:'var(--primary)', color:'white', borderRadius:50, padding:'8px 18px' }}>
                  Sign Up
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
