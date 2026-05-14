import React, { useState } from 'react';
import { FaPlus, FaTimes, FaUpload, FaImage } from 'react-icons/fa';
import toast from 'react-hot-toast';

const CATS  = ['Vegetarian','Non-Vegetarian','Dessert','Fast Food','Breakfast','Soup','Beverage'];
const DIFFS = ['Easy','Medium','Hard'];

const RecipeForm = ({ initialData, onSubmit, loading }) => {
  const [form, setForm] = useState({
    title:        initialData?.title        || '',
    description:  initialData?.description  || '',
    category:     initialData?.category     || '',
    difficulty:   initialData?.difficulty   || 'Easy',
    cookTime:     initialData?.cookTime     || '',
    prepTime:     initialData?.prepTime     || '',
    servings:     initialData?.servings     || '',
    tags:         initialData?.tags?.join(', ') || '',
    ingredients:  initialData?.ingredients?.length ? initialData.ingredients : [{ name:'', quantity:'' }],
    instructions: initialData?.instructions?.length ? initialData.instructions : [{ step:1, description:'' }],
  });
  const [imageFile,    setImageFile]    = useState(null);
  const [imagePreview, setImagePreview] = useState(initialData?.image || '');

  const ch = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImage = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be less than 5MB');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const addIng  = () => setForm(p => ({ ...p, ingredients: [...p.ingredients, { name:'', quantity:'' }] }));
  const remIng  = i  => setForm(p => ({ ...p, ingredients: p.ingredients.filter((_,idx) => idx !== i) }));
  const upIng   = (i,k,v) => { const a=[...form.ingredients]; a[i][k]=v; setForm(p=>({...p,ingredients:a})); };

  const addStep = () => setForm(p => ({ ...p, instructions: [...p.instructions, { step: p.instructions.length+1, description:'' }] }));
  const remStep = i  => setForm(p => ({ ...p, instructions: p.instructions.filter((_,idx)=>idx!==i).map((s,idx)=>({...s,step:idx+1})) }));
  const upStep  = (i,v) => { const a=[...form.instructions]; a[i].description=v; setForm(p=>({...p,instructions:a})); };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title.trim())       return toast.error('Title is required');
    if (!form.category)           return toast.error('Category is required');
    if (!form.description.trim()) return toast.error('Description is required');
    if (form.ingredients.some(x => !x.name.trim() || !x.quantity.trim())) return toast.error('Fill all ingredient fields');
    if (form.instructions.some(x => !x.description.trim()))               return toast.error('Fill all instruction steps');

    const fd = new FormData();
    fd.append('title',        form.title);
    fd.append('description',  form.description);
    fd.append('category',     form.category);
    fd.append('difficulty',   form.difficulty);
    fd.append('cookTime',     form.cookTime);
    fd.append('prepTime',     form.prepTime);
    fd.append('servings',     form.servings);
    fd.append('ingredients',  JSON.stringify(form.ingredients));
    fd.append('instructions', JSON.stringify(form.instructions));
    fd.append('tags',         JSON.stringify(form.tags.split(',').map(t=>t.trim()).filter(Boolean)));
    if (imageFile) fd.append('image', imageFile);
    await onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit} style={{ background:'white', borderRadius:20, padding:32, boxShadow:'var(--shadow)', border:'1.5px solid var(--border)' }}>

      {/* IMAGE UPLOAD */}
      <div className="form-group">
        <label className="form-label">Recipe Image (optional)</label>
        {imagePreview ? (
          <div style={{ position:'relative', marginBottom:8 }}>
            <img src={imagePreview} alt="preview"
              style={{ width:'100%', height:220, objectFit:'cover', borderRadius:12, border:'2px solid var(--border)' }}/>
            <button type="button" onClick={()=>{setImageFile(null);setImagePreview('');}}
              style={{ position:'absolute', top:10, right:10, background:'#e8540a', color:'white', border:'none', borderRadius:'50%', width:32, height:32, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <FaTimes/>
            </button>
          </div>
        ) : (
          <label htmlFor="imgUpload"
            style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', border:'2px dashed var(--border)', borderRadius:12, padding:'28px 20px', cursor:'pointer', background:'var(--gray-light)' }}>
            <FaImage size={34} color="var(--gray)" style={{marginBottom:8}}/>
            <span style={{fontWeight:700, color:'var(--gray)', marginBottom:4}}>Click to upload image</span>
            <span style={{fontSize:'0.78rem', color:'var(--gray)'}}>JPG, PNG or WebP — max 5MB</span>
            <input id="imgUpload" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} style={{display:'none'}}/>
          </label>
        )}
        {!imagePreview && (
          <div style={{marginTop:8}}>
            <label htmlFor="imgUpload" className="btn btn-outline btn-sm" style={{cursor:'pointer', display:'inline-flex'}}>
              <FaUpload/> Choose Image
            </label>
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Recipe Title *</label>
        <input name="title" value={form.title} onChange={ch} className="form-input" placeholder="e.g. Egg Sandwich" required/>
      </div>

      <div className="form-group">
        <label className="form-label">Description *</label>
        <textarea name="description" value={form.description} onChange={ch} className="form-textarea" placeholder="Describe your recipe..." required/>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Category *</label>
          <select name="category" value={form.category} onChange={ch} className="form-select" required>
            <option value="">Select...</option>
            {CATS.map(c=><option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Difficulty</label>
          <select name="difficulty" value={form.difficulty} onChange={ch} className="form-select">
            {DIFFS.map(d=><option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Prep Time (min) *</label>
          <input type="number" name="prepTime" value={form.prepTime} onChange={ch} className="form-input" placeholder="e.g. 10" min="0" required/>
        </div>
        <div className="form-group">
          <label className="form-label">Cook Time (min) *</label>
          <input type="number" name="cookTime" value={form.cookTime} onChange={ch} className="form-input" placeholder="e.g. 20" min="0" required/>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Servings *</label>
          <input type="number" name="servings" value={form.servings} onChange={ch} className="form-input" placeholder="e.g. 2" min="1" required/>
        </div>
        <div className="form-group">
          <label className="form-label">Tags (comma separated)</label>
          <input name="tags" value={form.tags} onChange={ch} className="form-input" placeholder="e.g. breakfast, quick"/>
        </div>
      </div>

      {/* INGREDIENTS */}
      <div className="form-group">
        <label className="form-label">Ingredients *</label>
        {form.ingredients.map((ing,i)=>(
          <div key={i} className="ing-row">
            <input value={ing.name} onChange={e=>upIng(i,'name',e.target.value)} className="form-input" placeholder="Ingredient name (e.g. egg)"/>
            <input value={ing.quantity} onChange={e=>upIng(i,'quantity',e.target.value)} className="form-input" placeholder="Qty (e.g. 2 pieces)"/>
            <button type="button" className="remove-btn" onClick={()=>remIng(i)} disabled={form.ingredients.length===1}><FaTimes/></button>
          </div>
        ))}
        <button type="button" className="add-field-btn" onClick={addIng}><FaPlus/> Add Ingredient</button>
      </div>

      {/* INSTRUCTIONS */}
      <div className="form-group">
        <label className="form-label">Instructions *</label>
        {form.instructions.map((inst,i)=>(
          <div key={i} className="step-row">
            <div className="step-row-num">{i+1}</div>
            <textarea value={inst.description} onChange={e=>upStep(i,e.target.value)}
              className="form-textarea" placeholder={`Step ${i+1}...`} style={{minHeight:72,flex:1}}/>
            <button type="button" className="remove-btn" onClick={()=>remStep(i)} disabled={form.instructions.length===1} style={{marginTop:8}}><FaTimes/></button>
          </div>
        ))}
        <button type="button" className="add-field-btn" onClick={addStep}><FaPlus/> Add Step</button>
      </div>

      <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{marginTop:8}}>
        {loading ? 'Saving...' : initialData ? '✅ Update Recipe' : '🚀 Publish Recipe'}
      </button>
    </form>
  );
};
export default RecipeForm;
