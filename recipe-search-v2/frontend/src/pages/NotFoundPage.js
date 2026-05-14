import React from 'react';
import { useNavigate } from 'react-router-dom';
const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="empty-state" style={{minHeight:'calc(100vh - 130px)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
      <div style={{fontFamily:'var(--font-display)',fontSize:'5rem',color:'var(--primary)',fontWeight:900}}>404</div>
      <div className="empty-emoji">🍽️</div>
      <div className="empty-title">Page Not Found</div>
      <div className="empty-text">This page doesn't exist or was moved.</div>
      <div style={{display:'flex',gap:12}}>
        <button className="btn btn-primary" onClick={()=>navigate('/')}>Go Home</button>
        <button className="btn btn-outline" onClick={()=>navigate(-1)}>Go Back</button>
      </div>
    </div>
  );
};
export default NotFoundPage;
