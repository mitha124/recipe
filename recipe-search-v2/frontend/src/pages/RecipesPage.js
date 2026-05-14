import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { recipeAPI } from '../utils/api';
import RecipeCard from '../components/Recipe/RecipeCard';

const CATS = ['', 'Vegetarian', 'Non-Vegetarian', 'Dessert', 'Fast Food', 'Breakfast', 'Soup', 'Beverage'];
const DIFFS = ['', 'Easy', 'Medium', 'Hard'];
const SORTS = [{ v: 'newest', l: 'Newest First' }, { v: 'popular', l: 'Most Viewed' }, { v: 'liked', l: 'Most Liked' }];

const RecipesPage = () => {
  const [sp] = useSearchParams();
  const [recipes, setRecipes]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [total, setTotal]         = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters]     = useState({
    search: '', category: sp.get('category') || '',
    difficulty: '', sort: 'newest', page: 1,
  });

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search)     params.search     = filters.search;
      if (filters.category)   params.category   = filters.category;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      params.sort  = filters.sort;
      params.page  = filters.page;
      params.limit = 12;
      const { data } = await recipeAPI.getAll(params);
      setRecipes(data.recipes);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const set = (key, val) => setFilters(p => ({ ...p, [key]: val, page: 1 }));

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: 24 }}>
          <h1 className="section-title">All Recipes</h1>
          <p style={{ color: 'var(--gray)', marginTop: 4 }}>{total} recipes available</p>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <input className="filter-search" placeholder="Search recipes by name..." value={filters.search}
            onChange={e => set('search', e.target.value)} />
          <select className="filter-sel" value={filters.category} onChange={e => set('category', e.target.value)}>
            <option value="">All Categories</option>
            {CATS.filter(Boolean).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="filter-sel" value={filters.difficulty} onChange={e => set('difficulty', e.target.value)}>
            <option value="">All Levels</option>
            {DIFFS.filter(Boolean).map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="filter-sel" value={filters.sort} onChange={e => set('sort', e.target.value)}>
            {SORTS.map(s => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
        </div>

        {loading
          ? <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div>
          : recipes.length === 0
            ? <div className="empty-state">
                <div className="empty-emoji">🍽️</div>
                <div className="empty-title">No recipes found</div>
                <div className="empty-text">Try different filters or search terms</div>
                <Link to="/recipes/create" className="btn btn-primary">Add First Recipe</Link>
              </div>
            : <div className="recipes-grid">{recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}</div>
        }

        {totalPages > 1 && (
          <div className="pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${filters.page === p ? 'active' : ''}`}
                onClick={() => setFilters(f => ({ ...f, page: p }))}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipesPage;
