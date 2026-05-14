import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaLeaf } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register({ name:form.name, email:form.email, password:form.password });
      toast.success('Account created! Welcome 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'calc(100vh - 66px)',display:'flex',alignItems:'center',background:'var(--gray-light)',padding:'20px 0'}}>
      <div className="form-container" style={{margin:'0 auto'}}>
        <div style={{textAlign:'center',marginBottom:22}}>
          <FaLeaf size={36} color="var(--primary)"/>
          <h1 className="form-title" style={{marginTop:10}}>Join RecipeShare</h1>
          <p className="form-subtitle">Create your free account</p>
        </div>
        <form onSubmit={submit}>
          <div className="form-group"><label className="form-label">Full Name</label>
            <input type="text" className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name" required/></div>
          <div className="form-group"><label className="form-label">Email</label>
            <input type="email" className="form-input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" required/></div>
          <div className="form-group"><label className="form-label">Password</label>
            <input type="password" className="form-input" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min 6 characters" required/></div>
          <div className="form-group"><label className="form-label">Confirm Password</label>
            <input type="password" className="form-input" value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})} placeholder="Repeat password" required/></div>
          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{marginTop:8}}>
            {loading ? 'Creating...' : 'Create Account'}</button>
        </form>
        <p style={{textAlign:'center',marginTop:20,color:'var(--gray)'}}>
          Already have an account? <Link to="/login" style={{color:'var(--primary)',fontWeight:700}}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};
export default RegisterPage;
