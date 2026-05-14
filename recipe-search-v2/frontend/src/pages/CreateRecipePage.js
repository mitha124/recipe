import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { recipeAPI } from '../utils/api';
import RecipeForm from '../components/Recipe/RecipeForm';

const CreateRecipePage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const onSubmit = async data => {
    setLoading(true);
    try {
      const { data: res } = await recipeAPI.create(data);
      toast.success('🎉 Recipe published successfully!');
      navigate(`/recipes/${res.recipe._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create recipe');
    } finally { setLoading(false); }
  };
  return (
    <div className="section"><div style={{maxWidth:800,margin:'0 auto'}}>
      <div style={{textAlign:'center',marginBottom:28}}>
        <h1 style={{fontFamily:'var(--font-display)',fontSize:'2rem',fontWeight:900}}>🍳 Add New Recipe</h1>
        <p style={{color:'var(--gray)',marginTop:6}}>Share your recipe with the community</p>
      </div>
      <RecipeForm onSubmit={onSubmit} loading={loading}/>
    </div></div>
  );
};
export default CreateRecipePage;
