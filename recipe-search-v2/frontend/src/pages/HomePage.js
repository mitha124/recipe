import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSearch, FaPlus, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { recipeAPI } from '../utils/api';
import RecipeCard from '../components/Recipe/RecipeCard';

const QUICK = ['egg','bread','chicken','rice','tomato','onion','potato','pasta','milk','garlic'];
const CATEGORIES = [
  { name:'All',        emoji:'🍽️' },
  { name:'Breakfast',  emoji:'🍳' },
  { name:'Vegetarian', emoji:'🥦' },
  { name:'Non-Vegetarian', emoji:'🍗' },
  { name:'Dessert',    emoji:'🍰' },
  { name:'Fast Food',  emoji:'🍔' },
  { name:'Soup',       emoji:'🍲' },
  { name:'Beverage',   emoji:'🥤' },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [popular, setPopular]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [ingredients, setIngredients] = useState([]);
  const [inputVal, setInputVal]     = useState('');

  useEffect(() => {
    recipeAPI.getPopular()
      .then(({ data }) => setPopular(data.recipes))
      .finally(() => setLoading(false));
  }, []);

  const addIng = () => {
    const v = inputVal.trim().toLowerCase();
    if (!v) return;
    if (ingredients.includes(v)) return toast.error('Already added!');
    setIngredients([...ingredients, v]);
    setInputVal('');
  };

  const handleSearch = () => {
    if (ingredients.length === 0) return toast.error('Add at least one ingredient!');
    navigate('/ingredient-search', { state: { ingredients } });
  };

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🍴 Online Recipe Sharing Platform</div>
          <h1>Find Recipes with <span className="highlight">What You Have</span></h1>
          <p>Enter the ingredients you have at home and discover recipes you can make right now. Share your own recipes with the community!</p>
          <div className="hero-actions">
            <Link to="/ingredient-search" className="btn btn-white btn-lg">
              <FaSearch /> Search by Ingredients
            </Link>
            <Link to="/diet-recipe" className="btn btn-lg" style={{ background:'rgba(255,255,255,0.15)', color:'white', borderColor:'rgba(255,255,255,0.4)' }}>
              🥗 Diet Recipes
            </Link>
            <Link to="/recipes" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}>
              Browse All Recipes
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Ingredient Search Box */}
      <div className="container">
        <div className="ingredient-box">
          <div className="ingredient-box-title">🔍 Quick Ingredient Search</div>
          <div className="ingredient-box-desc">Type ingredients you have → see matching recipes instantly</div>

          <div className="chips-area">
            {ingredients.length === 0
              ? <span className="chips-empty">Add ingredients below...</span>
              : ingredients.map((ing, i) => (
                  <div key={i} className="ing-chip">
                    {ing}
                    <button className="chip-x" onClick={() => setIngredients(ingredients.filter((_, idx) => idx !== i))}>×</button>
                  </div>
                ))
            }
          </div>

          <div className="ing-input-row">
            <input className="ing-text-input" value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addIng()}
              placeholder="e.g. egg, bread, chicken..." />
            <button className="btn btn-outline btn-sm" onClick={addIng}><FaPlus /> Add</button>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: '.75rem', color: 'var(--gray)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 8 }}>Quick Add</div>
            <div className="quick-adds">
              {QUICK.map(q => (
                <button key={q} className="quick-tag"
                  onClick={() => { if (!ingredients.includes(q)) setIngredients([...ingredients, q]); }}>
                  {q}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-primary btn-full btn-lg" onClick={handleSearch} disabled={ingredients.length === 0}>
            <FaSearch /> Find Recipes ({ingredients.length} ingredient{ingredients.length !== 1 ? 's' : ''})
          </button>
        </div>
      </div>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Browse by Category</h2>
              <p className="section-subtitle">Find recipes by meal type</p>
            </div>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map(c => (
              <div key={c.name} className="cat-card"
                onClick={() => navigate(c.name === 'All' ? '/recipes' : `/recipes?category=${c.name}`)}>
                <div className="cat-emoji">{c.emoji}</div>
                <div className="cat-name">{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Recipes */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">🔥 Popular Recipes</h2>
              <p className="section-subtitle">Most viewed recipes this week</p>
            </div>
            <Link to="/recipes" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          {loading
            ? <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
            : popular.length === 0
              ? <div className="empty-state"><div className="empty-emoji">🍽️</div><div className="empty-title">No recipes yet</div><div className="empty-text">Be the first to add one!</div><Link to="/recipes/create" className="btn btn-primary">Add Recipe</Link></div>
              : <div className="recipes-grid">{popular.map(r => <RecipeCard key={r._id} recipe={r} />)}</div>
          }
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Three simple steps to find your perfect recipe</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
            {[
              { step: '1', emoji: '🧺', title: 'Enter Ingredients', desc: 'Type the ingredients you have at home — like egg, bread, onion' },
              { step: '2', emoji: '🔍', title: 'Search Recipes', desc: 'Our system finds all recipes that match your ingredients' },
              { step: '3', emoji: '🍳', title: 'Start Cooking!', desc: 'Follow the step-by-step instructions and enjoy your meal' },
            ].map(h => (
              <div key={h.step} style={{ textAlign: 'center', padding: '28px 20px', background: 'white', borderRadius: 'var(--radius)', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow)' }}>
                <div style={{ width: 52, height: 52, background: 'var(--primary)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', fontSize: '1.3rem', fontWeight: 900, fontFamily: 'var(--font-display)' }}>{h.step}</div>
                <div style={{ fontSize: '2.2rem', marginBottom: 10 }}>{h.emoji}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8 }}>{h.title}</h3>
                <p style={{ color: 'var(--gray)', fontSize: '.88rem', lineHeight: 1.6 }}>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section-alt" style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, marginBottom: 12 }}>Have a Recipe to Share?</h2>
        <p style={{ color: 'var(--gray)', marginBottom: 24, fontSize: '1rem' }}>Join our community and share your favourite recipes with food lovers!</p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
          <Link to="/recipes/create" className="btn btn-outline btn-lg"><FaPlus /> Add Recipe</Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
