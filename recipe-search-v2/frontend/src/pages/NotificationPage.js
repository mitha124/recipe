import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBell, FaCheck, FaSave, FaEnvelope, FaGlobe, FaPaperPlane } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { notificationAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

// ── Time helpers ───────────────────────────────────────────────
const to12h = (t24 = '07:00') => {
  const [h, m] = t24.split(':').map(Number);
  return {
    hour:   String(h % 12 === 0 ? 12 : h % 12),
    minute: String(m).padStart(2, '0'),
    ampm:   h < 12 ? 'AM' : 'PM',
  };
};

const to24h = (hour, minute, ampm) => {
  let h = parseInt(hour, 10) || 12;
  if (ampm === 'AM' && h === 12) h = 0;
  if (ampm === 'PM' && h !== 12) h += 12;
  return `${String(h).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
};

const fmt = (t24) => {
  const { hour, minute, ampm } = to12h(t24);
  return `${hour}:${minute} ${ampm}`;
};

// ── Defaults ───────────────────────────────────────────────────
const DEFAULTS = {
  enabled:          true,
  emailEnabled:     true,
  webEnabled:       true,
  morningEnabled:   true,
  morningTime:      '07:00',
  afternoonEnabled: true,
  afternoonTime:    '13:00',
  nightEnabled:     true,
  nightTime:        '20:00',
};

// ── Single slot time-picker component ─────────────────────────
const SlotPicker = ({ slot, settings, onToggle, onTimeChange }) => {
  const { id, label, hint, emoji, color, bg, enableKey, timeKey, presets } = slot;
  const enabled  = settings[enableKey];
  const time24   = settings[timeKey] || '07:00';
  const { hour, minute, ampm } = to12h(time24);

  const setHour = (v) => {
    const n = parseInt(v, 10);
    if (v === '' || (n >= 1 && n <= 12)) {
      onTimeChange(timeKey, to24h(v || '12', minute, ampm));
    }
  };
  const setMinute = (v) => {
    const n = parseInt(v, 10);
    if (v === '' || (n >= 0 && n <= 59)) {
      onTimeChange(timeKey, to24h(hour, String(n).padStart(2,'0'), ampm));
    }
  };
  const setAmpm = (v) => onTimeChange(timeKey, to24h(hour, minute, v));

  const numInput = {
    border: `2px solid ${enabled ? color : '#ddd'}`,
    borderRadius: 8, padding: '8px 0', textAlign: 'center',
    fontFamily: 'var(--font-body)', fontSize: '1.2rem', fontWeight: 900,
    color: enabled ? color : '#aaa', background: enabled ? 'white' : '#f5f5f5',
    outline: 'none', width: 60,
  };

  return (
    <div style={{
      border: `2px solid ${enabled ? color + '55' : 'var(--border)'}`,
      borderRadius: 14, padding: '18px 20px',
      background: enabled ? bg : '#fafafa',
      transition: 'all 0.25s',
    }}>
      {/* Row 1 — label + toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: enabled ? 16 : 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.6rem' }}>{emoji}</span>
          <div>
            <div style={{ fontWeight: 800, color: enabled ? color : 'var(--gray)', fontSize: '0.95rem' }}>{label}</div>
            <div style={{ fontSize: '0.74rem', color: '#999', marginTop: 1 }}>{hint}</div>
          </div>
        </div>
        {/* Toggle switch */}
        <div onClick={() => onToggle(enableKey)} style={{
          width: 50, height: 27, borderRadius: 50, cursor: 'pointer', flexShrink: 0,
          background: enabled ? color : '#ccc', position: 'relative', transition: 'background 0.3s',
        }}>
          <div style={{
            width: 21, height: 21, background: 'white', borderRadius: '50%',
            position: 'absolute', top: 3, left: enabled ? 26 : 3,
            transition: 'left 0.3s', boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
          }}/>
        </div>
      </div>

      {/* Row 2 — time picker (only when enabled) */}
      {enabled && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            {/* Hour */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Hour</div>
              <input
                type="number" min="1" max="12" value={hour}
                onChange={e => setHour(e.target.value)}
                style={numInput}
              />
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: enabled ? color : '#ccc', marginTop: 14 }}>:</div>
            {/* Minute */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Min</div>
              <input
                type="number" min="0" max="59" value={parseInt(minute,10)}
                onChange={e => setMinute(e.target.value)}
                style={numInput}
              />
            </div>
            {/* AM / PM */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>AM/PM</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {['AM','PM'].map(v => (
                  <button key={v} onClick={() => setAmpm(v)} style={{
                    padding: '5px 14px', border: '2px solid',
                    borderColor: ampm === v ? color : '#ddd',
                    borderRadius: 7,
                    background: ampm === v ? color : 'white',
                    color:       ampm === v ? 'white' : '#aaa',
                    fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer',
                    fontFamily: 'var(--font-body)', transition: 'all 0.15s',
                  }}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
            {/* Live preview */}
            <div style={{
              flex: 1, marginLeft: 6, background: 'white',
              border: `1.5px dashed ${color}66`, borderRadius: 10,
              padding: '10px 12px', textAlign: 'center',
            }}>
              <div style={{ fontSize: '0.68rem', color: '#999', marginBottom: 3, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Set to</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color }}>{fmt(time24)}</div>
            </div>
          </div>

          {/* Quick presets */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {presets.map(p => {
              const active = time24 === p.t;
              return (
                <button key={p.t} onClick={() => onTimeChange(timeKey, p.t)} style={{
                  padding: '4px 12px', border: '1.5px solid',
                  borderColor: active ? color : '#ddd',
                  borderRadius: 20,
                  background: active ? color : 'white',
                  color:       active ? 'white' : '#888',
                  fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', transition: 'all 0.15s',
                }}>
                  {p.l}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

// ── Main Page ──────────────────────────────────────────────────
const NotificationPage = () => {
  const { user }  = useAuth();
  const navigate  = useNavigate();

  const [settings,      setSettings]      = useState(DEFAULTS);
  const [savedSettings, setSavedSettings] = useState(DEFAULTS);
  const [notifications, setNotifications] = useState([]);
  const [unread,        setUnread]        = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [testingEmail,  setTestingEmail]  = useState(false);
  const [tab,           setTab]           = useState('settings');
  const [emailOk,       setEmailOk]       = useState(false);
  const [serverTime,    setServerTime]    = useState('');
  const [serverTZ,      setServerTZ]      = useState('');

  useEffect(() => {
    Promise.all([
      notificationAPI.getSettings(),
      notificationAPI.getMy(),
      notificationAPI.getStatus(),
    ]).then(([s, n, st]) => {
      const saved = { ...DEFAULTS, ...(s.data.settings || {}) };
      setSettings(saved);
      setSavedSettings(saved);
      setNotifications(n.data.notifications || []);
      setUnread(n.data.unread || 0);
      setEmailOk(st.data.configured || false);
      setServerTime(st.data.serverTime || '');
      setServerTZ(st.data.serverTimezone || '');
    }).catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const toggle       = (key) => setSettings(p => ({ ...p, [key]: !p[key] }));
  const onTimeChange = (key, val) => setSettings(p => ({ ...p, [key]: val }));
  const hasChanges   = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { data } = await notificationAPI.updateSettings(settings);
      const saved = { ...DEFAULTS, ...(data.settings || {}) };
      setSavedSettings(saved);
      setSettings(saved);
      toast.success('✅ Notification settings saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const testEmail = async () => {
    setTestingEmail(true);
    try {
      const { data } = await notificationAPI.testEmail();
      toast.success(data.message || `✅ Test email sent to ${user?.email}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Test email failed — check terminal for details');
    } finally { setTestingEmail(false); }
  };

  const markAllRead = async () => {
    try {
      await notificationAPI.readAll();
      setNotifications(p => p.map(n => ({ ...n, isRead: true })));
      setUnread(0);
    } catch { toast.error('Failed to mark as read'); }
  };

  const handleNotifClick = async (notif) => {
    if (!notif.isRead) {
      await notificationAPI.readOne(notif._id);
      setNotifications(p => p.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
      setUnread(p => Math.max(0, p - 1));
    }
    navigate('/recipes');
  };

  const typeEmoji = { breakfast:'🌅', lunch:'☀️', dinner:'🌙', morning:'🌅', afternoon:'☀️', evening:'🌙', system:'🔔' };
  const timeAgo   = (d) => {
    const m = Math.floor((Date.now() - new Date(d)) / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    if (m < 1440) return `${Math.floor(m/60)}h ago`;
    return `${Math.floor(m/1440)}d ago`;
  };

  const SLOTS = [
    {
      id: 'morning', label: 'Morning Reminder', hint: 'Breakfast reminder every day',
      emoji: '🌅', color: '#e65100', bg: '#fff8f2',
      enableKey: 'morningEnabled', timeKey: 'morningTime',
      presets: [
        { l:'6:00 AM', t:'06:00' }, { l:'7:00 AM', t:'07:00' },
        { l:'7:30 AM', t:'07:30' }, { l:'8:00 AM', t:'08:00' },
        { l:'8:30 AM', t:'08:30' }, { l:'9:00 AM', t:'09:00' },
      ],
    },
    {
      id: 'afternoon', label: 'Afternoon Reminder', hint: 'Lunch reminder every day',
      emoji: '☀️', color: '#2e7d32', bg: '#f2fff4',
      enableKey: 'afternoonEnabled', timeKey: 'afternoonTime',
      presets: [
        { l:'12:00 PM', t:'12:00' }, { l:'12:30 PM', t:'12:30' },
        { l:'1:00 PM',  t:'13:00' }, { l:'1:15 PM',  t:'13:15' },
        { l:'1:30 PM',  t:'13:30' }, { l:'2:00 PM',  t:'14:00' },
      ],
    },
    {
      id: 'night', label: 'Night Reminder', hint: 'Dinner reminder every day',
      emoji: '🌙', color: '#6a1b9a', bg: '#fdf4ff',
      enableKey: 'nightEnabled', timeKey: 'nightTime',
      presets: [
        { l:'7:00 PM', t:'19:00' }, { l:'7:30 PM', t:'19:30' },
        { l:'8:00 PM', t:'20:00' }, { l:'8:45 PM', t:'20:45' },
        { l:'9:00 PM', t:'21:00' }, { l:'9:30 PM', t:'21:30' },
      ],
    },
  ];

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div style={{ background:'var(--bg)', minHeight:'calc(100vh - 66px)', padding:'32px 16px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
          <div style={{ width:54, height:54, background:'linear-gradient(135deg,#7b1818,#c0392b)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 16px rgba(192,57,43,.35)', flexShrink:0 }}>
            <FaBell size={22} color="white"/>
          </div>
          <div style={{ flex:1 }}>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.75rem', fontWeight:900, color:'var(--dark)', margin:0 }}>
              Notification Settings
            </h1>
            <p style={{ color:'var(--gray)', margin:0, fontSize:'0.83rem', marginTop:2 }}>
              {user?.email}
              {serverTime && (
                <span style={{ marginLeft:10, color:'var(--primary)', fontWeight:700 }}>
                  🕐 {serverTime} ({serverTZ || 'local'})
                </span>
              )}
            </p>
          </div>
        </div>

        {/* ── Email status ── */}
        <div style={{
          background: emailOk ? '#e8f5e9' : '#fff3e0',
          border: `1.5px solid ${emailOk ? '#a5d6a7' : '#ffcc80'}`,
          borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:'0.83rem',
        }}>
          {emailOk ? (
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                <FaCheck color="#2e7d32" size={13}/>
                <span style={{ color:'#2e7d32', fontWeight:800 }}>Email Configured ✓</span>
              </div>
              <div style={{ color:'#2e7d32', marginBottom:10 }}>
                Notifications will be sent to: <strong style={{ background:'#c8e6c9', padding:'2px 8px', borderRadius:6 }}>{user?.email}</strong>
                <span style={{ color:'#555', fontWeight:400, marginLeft:6, fontSize:'0.78rem' }}>(your login email)</span>
              </div>
              <button onClick={testEmail} disabled={testingEmail} style={{
                background: testingEmail ? '#aaa' : '#2e7d32', color:'white', border:'none',
                borderRadius:8, padding:'7px 16px', fontFamily:'var(--font-body)',
                fontWeight:700, fontSize:'0.8rem', cursor: testingEmail ? 'not-allowed' : 'pointer',
                display:'flex', alignItems:'center', gap:6,
              }}>
                <FaPaperPlane size={11}/> {testingEmail ? 'Sending...' : 'Send Test Email Now'}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                <span>⚠️</span>
                <span style={{ color:'#e65100', fontWeight:800 }}>Email Not Configured</span>
              </div>
              <div style={{ color:'#e65100', marginBottom:4 }}>
                Bell notifications still work. To enable email to <strong>{user?.email}</strong>:
              </div>
              <div style={{ fontSize:'0.78rem', color:'#555', lineHeight:1.7 }}>
                1. Open <code style={{ background:'#ffe0b2', padding:'1px 5px', borderRadius:4 }}>backend/.env</code><br/>
                2. Add <code style={{ background:'#ffe0b2', padding:'1px 5px', borderRadius:4 }}>EMAIL_USER=yourgmail@gmail.com</code><br/>
                3. Add <code style={{ background:'#ffe0b2', padding:'1px 5px', borderRadius:4 }}>EMAIL_PASS=your-app-password</code> &nbsp;
                  <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" style={{ color:'#e65100', fontWeight:700 }}>Get App Password →</a><br/>
                4. Restart backend: <code style={{ background:'#ffe0b2', padding:'1px 5px', borderRadius:4 }}>npm run dev</code>
              </div>
            </div>
          )}
        </div>

        {/* ── Tabs ── */}
        <div style={{ display:'flex', gap:4, marginBottom:22, background:'var(--gray-light)', borderRadius:12, padding:4 }}>
          {[
            { id:'settings',      label:'⚙️ My Settings' },
            { id:'notifications', label:`🔔 Inbox${unread > 0 ? ` (${unread})` : ''}` },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex:1, padding:'9px 8px', border:'none', borderRadius:9,
              fontFamily:'var(--font-body)', fontWeight:700, fontSize:'0.82rem', cursor:'pointer',
              background: tab===t.id ? 'white' : 'transparent',
              color:      tab===t.id ? 'var(--primary)' : 'var(--gray)',
              boxShadow:  tab===t.id ? '0 2px 8px rgba(0,0,0,.08)' : 'none',
              transition: 'all 0.2s',
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ══ SETTINGS TAB ══ */}
        {tab === 'settings' && (
          <div>

            {/* Master ON/OFF */}
            <div style={{
              background: settings.enabled ? 'linear-gradient(135deg,#1b5e20,#2e7d32)' : '#9e9e9e',
              borderRadius:14, padding:'16px 22px', marginBottom:18,
              display:'flex', alignItems:'center', justifyContent:'space-between', gap:14,
            }}>
              <div>
                <div style={{ fontWeight:900, color:'white', fontSize:'1rem' }}>
                  {settings.enabled ? '🟢 All Notifications ON' : '🔴 All Notifications OFF'}
                </div>
                <div style={{ color:'rgba(255,255,255,.8)', fontSize:'0.8rem', marginTop:2 }}>
                  {settings.enabled
                    ? 'Morning, Afternoon & Night reminders are active'
                    : 'No notifications will be sent until you turn this ON'}
                </div>
              </div>
              <div onClick={() => toggle('enabled')} style={{
                width:52, height:28, borderRadius:50, cursor:'pointer', flexShrink:0,
                background: settings.enabled ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)',
                position:'relative', transition:'background 0.3s',
              }}>
                <div style={{
                  width:22, height:22, background:'white', borderRadius:'50%',
                  position:'absolute', top:3, left: settings.enabled ? 27 : 3,
                  transition:'left 0.3s', boxShadow:'0 2px 6px rgba(0,0,0,0.25)',
                }}/>
              </div>
            </div>

            {settings.enabled && (
              <>
                {/* Delivery channels */}
                <div style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:14, padding:'16px 20px', marginBottom:18 }}>
                  <div style={{ fontWeight:800, color:'var(--dark)', marginBottom:12, fontSize:'0.9rem' }}>📬 Delivery Channels</div>
                  <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                    <div style={{ flex:1, minWidth:140, padding:'11px 14px', border:'2px solid var(--primary)', borderRadius:10, background:'var(--primary-pale)' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6, fontWeight:800, fontSize:'0.86rem' }}>
                        <FaGlobe size={13} color="var(--primary)"/> Website Bell
                      </div>
                      <div style={{ fontSize:'0.73rem', color:'var(--gray)', marginTop:3 }}>Bell icon in navbar — always on</div>
                      <div style={{ fontSize:'0.7rem', color:'var(--primary)', marginTop:3, fontWeight:700 }}>Always ON ✓</div>
                    </div>
                    <div onClick={() => toggle('emailEnabled')} style={{
                      flex:1, minWidth:140, padding:'11px 14px', cursor:'pointer',
                      border:`2px solid ${settings.emailEnabled ? 'var(--primary)' : 'var(--border)'}`,
                      borderRadius:10, background: settings.emailEnabled ? 'var(--primary-pale)' : '#fafafa',
                      transition:'all 0.2s',
                    }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:6, fontWeight:800, fontSize:'0.86rem' }}>
                          <FaEnvelope size={12} color={settings.emailEnabled ? 'var(--primary)' : 'var(--gray)'}/> Email
                        </div>
                        <div style={{ width:17, height:17, borderRadius:'50%', background: settings.emailEnabled ? 'var(--primary)' : '#ccc', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          {settings.emailEnabled && <FaCheck size={8} color="white"/>}
                        </div>
                      </div>
                      <div style={{ fontSize:'0.73rem', color:'var(--gray)', marginTop:3 }}>
                        {emailOk ? `Sends to ${user?.email}` : 'Configure .env to enable'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Three time slots ── */}
                <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:20 }}>
                  {SLOTS.map(slot => (
                    <SlotPicker
                      key={slot.id}
                      slot={slot}
                      settings={settings}
                      onToggle={toggle}
                      onTimeChange={onTimeChange}
                    />
                  ))}
                </div>

                {/* Summary */}
                {(settings.morningEnabled || settings.afternoonEnabled || settings.nightEnabled) && (
                  <div style={{ background:'var(--primary-pale)', border:'1.5px solid var(--primary)', borderRadius:12, padding:'14px 18px', marginBottom:18 }}>
                    <div style={{ fontWeight:800, fontSize:'0.85rem', color:'var(--primary)', marginBottom:8 }}>📋 Your Daily Schedule</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                      {settings.morningEnabled   && <div style={{ fontSize:'0.82rem', color:'var(--dark)' }}>🌅 Morning   — <strong>{fmt(settings.morningTime)}</strong></div>}
                      {settings.afternoonEnabled && <div style={{ fontSize:'0.82rem', color:'var(--dark)' }}>☀️ Afternoon — <strong>{fmt(settings.afternoonTime)}</strong></div>}
                      {settings.nightEnabled     && <div style={{ fontSize:'0.82rem', color:'var(--dark)' }}>🌙 Night     — <strong>{fmt(settings.nightTime)}</strong></div>}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Save button */}
            <button
              onClick={saveSettings}
              disabled={saving || !hasChanges}
              className="btn btn-primary btn-full"
              style={{ padding:'14px', fontSize:'1rem', fontWeight:900, opacity: hasChanges ? 1 : 0.55 }}>
              {saving ? 'Saving...' : hasChanges
                ? <><FaSave style={{ marginRight:8 }}/>Save Notification Settings</>
                : <><FaCheck style={{ marginRight:8 }}/>Settings Saved</>}
            </button>

            {hasChanges && (
              <p style={{ textAlign:'center', color:'var(--primary)', fontSize:'0.8rem', marginTop:8, fontWeight:700 }}>
                ⚠️ You have unsaved changes — click Save to apply
              </p>
            )}

            {/* How it works */}
            <div style={{ background:'var(--gray-light)', borderRadius:14, padding:'14px 18px', marginTop:18 }}>
              <div style={{ fontWeight:800, fontSize:'0.84rem', marginBottom:8, color:'var(--dark)' }}>ℹ️ How it works</div>
              {[
                '✅ Set separate times for Morning, Afternoon, and Night reminders',
                '✅ Use the Hour / Minute / AM PM picker or quick preset buttons',
                '✅ Toggle any slot OFF to skip that reminder (e.g. disable afternoon)',
                '✅ You can change times anytime — just update and click Save',
                '✅ Notifications fire automatically every day at your chosen times',
                '✅ Time is based on your laptop\'s system clock',
              ].map((t, i) => (
                <div key={i} style={{ fontSize:'0.8rem', color:'var(--gray)', marginBottom:4 }}>{t}</div>
              ))}
            </div>

          </div>
        )}

        {/* ══ INBOX TAB ══ */}
        {tab === 'notifications' && (
          <div>
            {unread > 0 && (
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                <span style={{ fontSize:'0.84rem', color:'var(--gray)', fontWeight:600 }}>{unread} unread</span>
                <button onClick={markAllRead} className="btn btn-outline btn-sm">
                  <FaCheck size={10}/> Mark all read
                </button>
              </div>
            )}
            {notifications.length === 0 ? (
              <div className="empty-state">
                <div className="empty-emoji">💌</div>
                <h3 className="empty-title">No notifications yet</h3>
                <p className="empty-text">Notifications appear here automatically at your saved times every day.</p>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {notifications.map(n => (
                  <div key={n._id} onClick={() => handleNotifClick(n)}
                    style={{
                      background: n.isRead ? 'white' : '#fff8f8',
                      border:`1.5px solid ${n.isRead ? 'var(--border)' : 'var(--primary)'}`,
                      borderRadius:12, padding:'14px 16px',
                      display:'flex', gap:12, cursor:'pointer', transition:'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
                    onMouseLeave={e => e.currentTarget.style.transform=''}>
                    <div style={{ width:44, height:44, borderRadius:10, fontSize:'1.3rem', flexShrink:0, background: n.isRead ? 'var(--gray-light)' : 'var(--primary-pale)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {typeEmoji[n.type] || '🔔'}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:800, fontSize:'0.88rem', color:'var(--dark)', marginBottom:3 }}>{n.title}</div>
                      <div style={{ fontSize:'0.8rem', color:'var(--gray)', lineHeight:1.5, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>{n.message}</div>
                      <div style={{ fontSize:'0.72rem', color:'var(--gray)', marginTop:3 }}>{timeAgo(n.createdAt)}</div>
                    </div>
                    {!n.isRead && <div style={{ width:9, height:9, borderRadius:'50%', background:'var(--primary)', flexShrink:0, marginTop:5 }}/>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default NotificationPage;
