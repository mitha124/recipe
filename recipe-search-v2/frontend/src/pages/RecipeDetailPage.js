import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaClock, FaHeart, FaEdit, FaTrash, FaBookmark, FaUsers } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { recipeAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DIFF_COLOR = { Easy: '#40916c', Medium: '#f4a261', Hard: '#e76f51' };
const CAT_EMOJI  = { Vegetarian:'🥦', 'Non-Vegetarian':'🍗', Dessert:'🍰', 'Fast Food':'🍔', Breakfast:'🍳', Soup:'🍲', Beverage:'🥤' };

const RecipeDetailPage = () => {
  const { id }  = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked]   = useState(false);
  const [likes, setLikes]   = useState(0);

  useEffect(() => {
    recipeAPI.getOne(id)
      .then(({ data }) => {
        setRecipe(data.recipe);
        setLikes(data.recipe.likes?.length || 0);
        if (user) setLiked(data.recipe.likes?.includes(user._id));
      })
      .catch(() => { toast.error('Recipe not found'); navigate('/recipes'); })
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  const handleLike = async () => {
    if (!isAuthenticated) return toast.error('Please login to like recipes');
    try {
      const { data } = await recipeAPI.like(id);
      setLiked(data.liked); setLikes(data.likesCount);
      toast.success(data.liked ? '❤️ Liked!' : 'Unliked');
    } catch { toast.error('Failed'); }
  };

  const handleSave = async () => {
    if (!isAuthenticated) return toast.error('Please login to save recipes');
    try {
      const { data } = await recipeAPI.save(id);
      toast.success(data.saved ? '🔖 Saved!' : 'Removed from saved');
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this recipe?')) return;
    try {
      await recipeAPI.delete(id);
      toast.success('Recipe deleted');
      navigate('/recipes');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!recipe) return null;

  const isAuthor = user?._id === recipe.author?._id;
  const canEdit  = isAuthor || user?.role === 'admin';

  return (
    <div className="recipe-detail">
      {/* Image */}
      {recipe.image
        ? <img src={recipe.image} alt={recipe.title} className="recipe-detail-img" onError={e => e.target.style.display = 'none'} />
        : <div style={{ width: '100%', height: 320, background: 'var(--primary-pale)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '6rem', marginBottom: 28 }}>{CAT_EMOJI[recipe.category] || '🍽️'}</div>
      }

      {/* Title & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <span className="recipe-card-cat">{recipe.category}</span>
          <h1 className="recipe-detail-title" style={{ marginTop: 6 }}>{recipe.title}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className={`btn btn-sm ${liked ? 'btn-accent' : 'btn-outline'}`} onClick={handleLike}>
            <FaHeart /> {likes}
          </button>
          <button className="btn btn-outline btn-sm" onClick={handleSave}><FaBookmark /> Save</button>
          {canEdit && (
            <>
              <button className="btn btn-outline btn-sm" onClick={() => navigate(`/recipes/${id}/edit`)}><FaEdit /> Edit</button>
              <button className="btn btn-danger btn-sm" onClick={handleDelete}><FaTrash /></button>
            </>
          )}
        </div>
      </div>

      {/* Author & Date */}
      <p style={{ color: 'var(--gray)', fontSize: '.88rem', marginBottom: 12 }}>
        👨‍🍳 by <strong style={{ color: 'var(--dark)' }}>{recipe.author?.name}</strong>
        &nbsp;·&nbsp; 📅 {new Date(recipe.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      <p className="recipe-detail-desc">{recipe.description}</p>

      {/* Tags */}
      {recipe.tags?.length > 0 && (
        <div className="recipe-tags">
          {recipe.tags.map(t => <span key={t} className="recipe-tag">#{t}</span>)}
        </div>
      )}

      {/* Meta grid */}
      <div className="meta-grid">
        <div className="meta-item"><div className="meta-lbl">Prep Time</div><div className="meta-val">{recipe.prepTime} min</div></div>
        <div className="meta-item"><div className="meta-lbl">Cook Time</div><div className="meta-val">{recipe.cookTime} min</div></div>
        <div className="meta-item"><div className="meta-lbl">Total Time</div><div className="meta-val">{recipe.totalTime} min</div></div>
        <div className="meta-item"><div className="meta-lbl">Servings</div><div className="meta-val"><FaUsers size={14} style={{ marginRight: 4 }} />{recipe.servings}</div></div>
        <div className="meta-item"><div className="meta-lbl">Difficulty</div><div className="meta-val" style={{ color: DIFF_COLOR[recipe.difficulty] }}>{recipe.difficulty}</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 36 }}>
        {/* Ingredients */}
        <div>
          <h2 className="detail-sec-title">🧂 Ingredients</h2>
          <ul className="ing-list">
            {recipe.ingredients?.map((ing, i) => (
              <li key={i}>
                <span className="ing-name">{ing.name}</span>
                <span className="ing-qty">{ing.quantity}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Instructions */}
        <div>
          <h2 className="detail-sec-title">📋 Instructions</h2>
          <ul className="steps-list">
            {recipe.instructions?.map((inst, i) => (
              <li key={i} className="step-item">
                <div className="step-num">{inst.step || i + 1}</div>
                <div className="step-text">{inst.description}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Back button */}
      <div style={{ marginTop: 40, paddingTop: 24, borderTop: '2px solid var(--border)', display: 'flex', gap: 12 }}>
        <button className="btn btn-outline" onClick={() => navigate(-1)}>← Back</button>
        <Link to="/ingredient-search" className="btn btn-primary">🔍 Search More Recipes</Link>
      </div>
    </div>
  );
};

export default RecipeDetailPage;
