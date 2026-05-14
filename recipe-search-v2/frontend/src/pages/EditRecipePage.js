import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { recipeAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import RecipeForm from '../components/Recipe/RecipeForm';

const EditRecipePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    recipeAPI.getOne(id).then(({ data }) => {
      if (data.recipe.author._id !== user?._id && user?.role !== 'admin') { toast.error('Not authorized'); navigate('/recipes'); return; }
      setRecipe(data.recipe);
    }).catch(() => { toast.error('Recipe not found'); navigate('/recipes'); });
  }, [id, user, navigate]);

  const onSubmit = async data => {
    setLoading(true);
    try {
      const { data: res } = await recipeAPI.update(id, data);
      toast.success('Recipe updated!');
      navigate(`/recipes/${res.recipe._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setLoading(false); }
  };

  if (!recipe) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="section"><div style={{maxWidth:800,margin:'0 auto'}}>
      <h1 style={{fontFamily:'var(--font-display)',fontSize:'2rem',fontWeight:900,marginBottom:8}}>✏️ Edit Recipe</h1>
      <p style={{color:'var(--gray)',marginBottom:24}}>Update your recipe details</p>
      <RecipeForm initialData={recipe} onSubmit={onSubmit} loading={loading}/>
    </div></div>
  );
};
export default EditRecipePage;
