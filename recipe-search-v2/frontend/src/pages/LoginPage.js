import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaLeaf } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm] = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back! 👋');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'calc(100vh - 66px)',display:'flex',alignItems:'center',background:'var(--gray-light)'}}>
      <div className="form-container" style={{margin:'0 auto'}}>
        <div style={{textAlign:'center',marginBottom:24}}>
          <FaLeaf size={36} color="var(--primary)"/>
          <h1 className="form-title" style={{marginTop:10}}>Welcome Back</h1>
          <p className="form-subtitle">Sign in to your account</p>
        </div>
        <form onSubmit={submit}>
          <div className="form-group"><label className="form-label">Email</label>
            <input type="email" className="form-input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" required/></div>
          <div className="form-group"><label className="form-label">Password</label>
            <input type="password" className="form-input" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Your password" required/></div>
          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{marginTop:8}}>
            {loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p style={{textAlign:'center',marginTop:20,color:'var(--gray)'}}>
          New here? <Link to="/register" style={{color:'var(--primary)',fontWeight:700}}>Create Account</Link>
        </p>
        <div style={{marginTop:16,padding:12,background:'var(--primary-pale)',borderRadius:10,fontSize:'.82rem',color:'var(--gray)',textAlign:'center'}}>
          <strong>Demo:</strong> admin@recipeshare.com / admin123
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
