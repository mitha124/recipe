import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaClock, FaUsers, FaHeart } from 'react-icons/fa';

const FOOD_EMOJIS = {
  'Breakfast': '🍳', 'Vegetarian': '🥗', 'Non-Vegetarian': '🍗',
  'Dessert': '🍰', 'Fast Food': '🍔', 'Soup': '🍲', 'Beverage': '🥤',
};

const RecipeCard = ({ recipe }) => {
  const navigate = useNavigate();

  return (
    <div className="recipe-card" onClick={() => navigate(`/recipes/${recipe._id}`)}>
      {recipe.image
        ? <img src={recipe.image} alt={recipe.title} className="recipe-card-img"
            onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
        : null
      }
      <div className="recipe-card-no-img" style={{ display: recipe.image ? 'none' : 'flex' }}>
        {FOOD_EMOJIS[recipe.category] || '🍽️'}
      </div>

      <div className="recipe-card-body">
        <span className="recipe-card-cat">{recipe.category}</span>
        <h3 className="recipe-card-title">{recipe.title}</h3>
        <div className="recipe-card-meta">
          <span><FaClock size={11} /> {(recipe.prepTime || 0) + (recipe.cookTime || 0)} min</span>
          <span><FaUsers size={11} /> {recipe.servings}</span>
          <span style={{ color: recipe.difficulty === 'Easy' ? '#16a34a' : recipe.difficulty === 'Medium' ? '#d97706' : '#dc2626', fontWeight: 700, fontSize: '0.78rem' }}>
            {recipe.difficulty}
          </span>
        </div>
        <div className="recipe-card-footer">
          <span className="recipe-card-author"
            onClick={e => { e.stopPropagation(); navigate(`/profile/${recipe.author?._id}`); }}
            style={{ cursor: 'pointer' }}>
            👤 {recipe.author?.name || 'Chef'}
          </span>
          <span className="recipe-card-likes"><FaHeart size={11} /> {recipe.likes?.length || 0}</span>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
