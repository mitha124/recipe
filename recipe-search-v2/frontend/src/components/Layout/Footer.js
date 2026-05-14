import React from 'react';
import { Link } from 'react-router-dom';
import { FaLeaf, FaHeart } from 'react-icons/fa';

const Footer = () => (
  <footer>
    <div className="footer-inner">
      <div>
        <div className="footer-brand"><FaLeaf /> RecipeShare</div>
        <p className="footer-desc">
          A community platform where food lovers discover, share, and search recipes
          by the ingredients they have at home.
        </p>
      </div>
      <div>
        <div className="footer-heading">Explore</div>
        <ul className="footer-links">
          <li><Link to="/recipes">Browse Recipes</Link></li>
          <li><Link to="/ingredient-search">Ingredient Search</Link></li>
          <li><Link to="/recipes/create">Add Recipe</Link></li>
          <li><Link to="/register">Join Community</Link></li>
        </ul>
      </div>
      <div>
        <div className="footer-heading">Categories</div>
        <ul className="footer-links">
          <li><Link to="/recipes?category=Vegetarian">Vegetarian</Link></li>
          <li><Link to="/recipes?category=Non-Vegetarian">Non-Vegetarian</Link></li>
          <li><Link to="/recipes?category=Dessert">Desserts</Link></li>
          <li><Link to="/recipes?category=Fast Food">Fast Food</Link></li>
        </ul>
      </div>
    </div>
    <div className="footer-bottom">
      Made with <FaHeart style={{ color: 'var(--accent)', margin: '0 4px' }} /> by RecipeShare Community &copy; {new Date().getFullYear()}
    </div>
  </footer>
);

export default Footer;
