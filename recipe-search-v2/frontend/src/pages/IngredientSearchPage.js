import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaSearch, FaPlus, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { recipeAPI } from '../utils/api';
import RecipeCard from '../components/Recipe/RecipeCard';

const QUICK = ['egg','bread','chicken','rice','tomato','onion','potato','pasta','milk','garlic','cheese','carrot','butter','flour','sugar','lentil','paneer','banana'];

const IngredientSearchPage = () => {
  const location  = useLocation();
  const navigate  = useNavigate();
  const [ingredients, setIngredients] = useState(location.state?.ingredients || []);
  const [inputVal, setInputVal]   = useState('');
  const [results, setResults]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [searched, setSearched]   = useState(false);

  // Auto-search if navigated with ingredients
  useEffect(() => {
    if (location.state?.ingredients?.length > 0) handleSearch(location.state.ingredients);
  }, []); // eslint-disable-line

  const addIng = () => {
    const v = inputVal.trim().toLowerCase();
    if (!v) return;
    if (ingredients.includes(v)) return toast.error('Already added!');
    setIngredients(prev => [...prev, v]);
    setInputVal('');
  };

  const removeIng = (i) => setIngredients(prev => prev.filter((_, idx) => idx !== i));

  const handleSearch = async (ings) => {
    const list = ings || ingredients;
    if (list.length === 0) return toast.error('Add at least one ingredient!');
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await recipeAPI.searchByIngredients(list);
      setResults(data);
      if (data.count === 0) toast('No exact matches found. Try different ingredients.', { icon: '🔍' });
      else toast.success(`Found ${data.count} matching recipe${data.count !== 1 ? 's' : ''}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Search failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-light))', color: 'white', padding: '48px 24px 60px', textAlign: 'center' }}>
        <div style={{ fontSize: '.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', opacity: .8, marginBottom: 10 }}>🔍 Smart Recipe Finder</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, marginBottom: 10 }}>
          Find Recipes by Ingredients
        </h1>
        <p style={{ opacity: .85, fontSize: '1rem', maxWidth: 520, margin: '0 auto' }}>
          Enter the ingredients you have at home. We'll show you every recipe you can make!
        </p>
      </div>

      <div className="container" style={{ marginTop: '-32px', paddingBottom: 60 }}>
        {/* Search Box */}
        <div className="ingredient-box" style={{ maxWidth: 800, marginBottom: 36 }}>
          <div className="ingredient-box-title">Your Ingredients</div>
          <div className="ingredient-box-desc">Add as many ingredients as you like. Even partial matches will show up!</div>

          {/* Chips */}
          <div className="chips-area">
            {ingredients.length === 0
              ? <span className="chips-empty">No ingredients added yet. Type below or use quick-add...</span>
              : ingredients.map((ing, i) => (
                  <div key={i} className="ing-chip">
                    {ing}
                    <button className="chip-x" onClick={() => removeIng(i)}>×</button>
                  </div>
                ))
            }
          </div>

          {/* Input */}
          <div className="ing-input-row">
            <input className="ing-text-input" value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addIng()}
              placeholder="Type an ingredient and press Enter or click +" />
            <button className="btn btn-outline" onClick={addIng}><FaPlus /></button>
          </div>

          {/* Quick add */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: '.75rem', color: 'var(--gray)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 8 }}>Quick Add</div>
            <div className="quick-adds">
              {QUICK.map(q => (
                <button key={q} className="quick-tag"
                  onClick={() => { if (!ingredients.includes(q)) setIngredients(p => [...p, q]); }}>
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary btn-full btn-lg" onClick={() => handleSearch()} disabled={loading || ingredients.length === 0}>
              {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Searching...</> : <><FaSearch /> Search Recipes</>}
            </button>
            {ingredients.length > 0 && (
              <button className="btn btn-outline" onClick={() => { setIngredients([]); setResults(null); setSearched(false); }}>
                <FaTimes /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {loading && (
          <div className="loading-screen" style={{ minHeight: 200 }}><div className="spinner" /></div>
        )}

        {!loading && searched && results && (
          <div>
            <div className="results-header">
              <div className="results-count">
                {results.count > 0 ? `✅ ${results.count} Recipe${results.count !== 1 ? 's' : ''} Found` : '❌ No Recipes Found'}
              </div>
              {results.searchedIngredients?.length > 0 && (
                <div className="searched-chips">
                  {results.searchedIngredients.map(i => <span key={i} className="searched-chip">✓ {i}</span>)}
                </div>
              )}
            </div>

            {results.count === 0 ? (
              <div className="empty-state">
                <div className="empty-emoji">🔍</div>
                <div className="empty-title">No matching recipes found</div>
                <div className="empty-text">Try adding different or fewer ingredients. Even one common ingredient like "egg" or "rice" will show many results.</div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={() => { setIngredients(['egg']); handleSearch(['egg']); }}>Try with "egg"</button>
                  <button className="btn btn-outline" onClick={() => navigate('/recipes')}>Browse All Recipes</button>
                </div>
              </div>
            ) : (
              <>
                {/* Match legend */}
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 20, padding: '12px 16px', background: 'white', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: '.82rem', color: 'var(--gray)' }}>
                  <span style={{ fontWeight: 700 }}>Match key:</span>
                  <span><span style={{ background: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: 20, fontSize: '.75rem', fontWeight: 800 }}>✓ 100%</span> All your ingredients match</span>
                  <span><span style={{ background: 'var(--accent)', color: 'white', padding: '2px 8px', borderRadius: 20, fontSize: '.75rem', fontWeight: 800 }}>✓ 50%</span> Some ingredients match</span>
                </div>
                <div className="recipes-grid">
                  {results.recipes.map(r => (
                    <RecipeCard key={r._id} recipe={r}
                      matchPercent={r.matchPercent}
                      matchedList={r.matchedList}
                      missingList={r.missingList} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Not searched yet */}
        {!searched && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--gray)' }}>
            <div style={{ fontSize: '4rem', marginBottom: 14 }}>🧺</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, marginBottom: 8, color: 'var(--dark)' }}>Add ingredients to get started</div>
            <p style={{ fontSize: '.9rem' }}>For example: add "egg", "bread", "butter" to see recipes like French Toast, Egg Sandwich, and more!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IngredientSearchPage;
