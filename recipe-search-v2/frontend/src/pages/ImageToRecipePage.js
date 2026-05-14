import React, { useState, useRef, useCallback } from 'react';
import { FaCamera, FaUpload, FaTimes, FaUtensils, FaFire, FaClock, FaLeaf, FaRedo } from 'react-icons/fa';
import toast from 'react-hot-toast';
import API from '../utils/api';

// ── Helpers ────────────────────────────────────────────────────
const fileToBase64 = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload  = () => res(r.result.split(',')[1]);
    r.onerror = () => rej(new Error('Failed to read file'));
    r.readAsDataURL(file);
  });

// Compress image to max 1200px wide and convert to JPEG to reduce size
const compressImage = (file) =>
  new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const MAX = 1200;
      let { width, height } = img;
      if (width > MAX) { height = Math.round(height * MAX / width); width = MAX; }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        blob => {
          if (!blob) { rej(new Error('Compression failed')); return; }
          const compressed = new File([blob], 'image.jpg', { type: 'image/jpeg' });
          res(compressed);
        },
        'image/jpeg', 0.82
      );
    };
    img.onerror = () => rej(new Error('Failed to load image'));
    img.src = url;
  });

// ── Main Page ──────────────────────────────────────────────────
const ImageToRecipePage = () => {
  const [image,       setImage]       = useState(null);
  const [stage,       setStage]       = useState('upload'); // upload|detecting|detected|generating|done|error
  const [ingredients, setIngredients] = useState([]);
  const [recipe,      setRecipe]      = useState(null);
  const [scene,       setScene]       = useState('');
  const [errorMsg,    setErrorMsg]    = useState('');
  const [dragging,    setDragging]    = useState(false);
  const inputRef = useRef(null);

  // ── Load image file ──────────────────────────────────────────
  const loadImage = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please upload an image file'); return; }
    if (file.size > 20 * 1024 * 1024)   { toast.error('Image too large — max 20 MB'); return; }
    try {
      // Show original preview immediately
      const preview = URL.createObjectURL(file);
      setImage({ file, preview, base64: null, type: 'image/jpeg' });
      setStage('upload');
      setIngredients([]); setRecipe(null);
      setScene(''); setErrorMsg('');

      // Compress in background then store base64
      const compressed = await compressImage(file);
      const base64     = await fileToBase64(compressed);
      setImage({ file: compressed, preview, base64, type: 'image/jpeg' });
    } catch (err) {
      toast.error('Failed to process image: ' + err.message);
    }
  };

  const onFileChange = (e) => { if (e.target.files[0]) loadImage(e.target.files[0]); };
  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    if (e.dataTransfer.files[0]) loadImage(e.dataTransfer.files[0]);
  }, []);

  // ── Step 1: Detect ingredients via backend proxy ─────────────
  const detectIngredients = async () => {
    if (!image) return;
    if (!image.base64) { toast.error('Image is still processing, please wait a moment'); return; }
    setStage('detecting'); setErrorMsg('');
    try {
      const { data } = await API.post('/ai/analyse-image', {
        imageBase64: image.base64,
        mediaType:   image.type,
      });
      if (!data.success || !data.ingredients?.length) {
        throw new Error('No ingredients detected. Try a clearer photo.');
      }
      setIngredients(data.ingredients);
      setScene(data.scene || '');
      setStage('detected');
      toast.success(`✅ Found ${data.ingredients.length} ingredients!`);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to detect ingredients';
      setErrorMsg(msg);
      setStage('error');
    }
  };

  // ── Step 2: Generate recipe via backend proxy ─────────────────
  const generateRecipe = async () => {
    if (!ingredients.length) return;
    setStage('generating'); setErrorMsg('');
    try {
      const { data } = await API.post('/ai/generate-recipe', { ingredients });
      if (!data.success || !data.recipe?.name) {
        throw new Error('Could not generate recipe. Please try again.');
      }
      setRecipe(data.recipe);
      setStage('done');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to generate recipe';
      setErrorMsg(msg);
      setStage('error');
    }
  };

  const reset = () => {
    setImage(null); setStage('upload');
    setIngredients([]); setRecipe(null);
    setScene(''); setErrorMsg('');
    if (inputRef.current) inputRef.current.value = '';
  };

  // ── Render ────────────────────────────────────────────────────
  return (
    <div style={{ background:'var(--bg)', minHeight:'calc(100vh - 66px)', padding:'32px 16px' }}>
      <div style={{ maxWidth:720, margin:'0 auto' }}>

        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:64, height:64, background:'linear-gradient(135deg,#7b1818,#c0392b)', borderRadius:'50%', boxShadow:'0 4px 18px rgba(192,57,43,.35)', marginBottom:14 }}>
            <FaCamera size={26} color="white"/>
          </div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'2rem', fontWeight:900, color:'var(--dark)', margin:0 }}>
            📸 Image to Recipe
          </h1>
          <p style={{ color:'var(--gray)', marginTop:8, fontSize:'0.95rem' }}>
            Upload a photo of your fridge, ingredients, or any food — AI will detect what's there and generate a recipe instantly
          </p>
        </div>

        {/* Step indicator */}
        <div style={{ display:'flex', justifyContent:'center', gap:0, marginBottom:28 }}>
          {[
            { n:1, label:'Upload Photo',       done: ['detected','generating','done','error'].includes(stage) || !!image },
            { n:2, label:'Detect Ingredients', done: ['generating','done'].includes(stage) },
            { n:3, label:'Get Recipe',         done: stage === 'done' },
          ].map((s, i) => (
            <div key={s.n} style={{ display:'flex', alignItems:'center' }}>
              <div style={{ textAlign:'center' }}>
                <div style={{
                  width:34, height:34, borderRadius:'50%', margin:'0 auto 4px',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  background: s.done ? 'var(--primary)' : 'var(--gray-light)',
                  color:      s.done ? 'white' : 'var(--gray)',
                  fontWeight:900, fontSize:'0.9rem', transition:'all 0.3s',
                }}>
                  {s.n}
                </div>
                <div style={{ fontSize:'0.68rem', fontWeight:700, color: s.done ? 'var(--primary)' : 'var(--gray)', whiteSpace:'nowrap' }}>
                  {s.label}
                </div>
              </div>
              {i < 2 && (
                <div style={{ width:48, height:2, background: s.done ? 'var(--primary)' : 'var(--border)', margin:'0 4px', marginBottom:22, transition:'background 0.3s' }}/>
              )}
            </div>
          ))}
        </div>

        {/* Upload zone — shown when no image */}
        {!image ? (
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border:`3px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
              borderRadius:20, padding:'60px 24px', textAlign:'center', cursor:'pointer',
              background: dragging ? 'var(--primary-pale)' : 'white', transition:'all 0.2s',
            }}>
            <div style={{ fontSize:'3.5rem', marginBottom:12 }}>📷</div>
            <div style={{ fontWeight:800, fontSize:'1.1rem', color:'var(--dark)', marginBottom:6 }}>
              Drop your image here or click to browse
            </div>
            <div style={{ color:'var(--gray)', fontSize:'0.85rem', marginBottom:20 }}>
              Works with: fridge photos, ingredient layouts, cooked dishes, market shots
            </div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'var(--primary)', color:'white', padding:'10px 24px', borderRadius:50, fontWeight:800, fontSize:'0.9rem' }}>
              <FaUpload size={13}/> Choose Image
            </div>
            <div style={{ marginTop:14, color:'var(--gray)', fontSize:'0.78rem' }}>JPG, PNG, WEBP — max 10 MB</div>
            <input ref={inputRef} type="file" accept="image/*" onChange={onFileChange} style={{ display:'none' }}/>
          </div>
        ) : (
          <div>
            {/* Image preview */}
            <div style={{ background:'white', borderRadius:16, overflow:'hidden', border:'1.5px solid var(--border)', marginBottom:16, position:'relative' }}>
              <img src={image.preview} alt="Uploaded" style={{ width:'100%', maxHeight:340, objectFit:'cover', display:'block' }}/>
              <button onClick={reset} style={{ position:'absolute', top:12, right:12, background:'rgba(0,0,0,0.6)', border:'none', borderRadius:'50%', width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'white' }}>
                <FaTimes size={14}/>
              </button>
              {scene && (
                <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'rgba(0,0,0,0.55)', color:'white', fontSize:'0.78rem', padding:'8px 14px', fontWeight:600 }}>
                  🔍 {scene}
                </div>
              )}
            </div>

            {/* Detecting loader */}
            {stage === 'detecting' && (
              <div style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:14, padding:'28px', textAlign:'center', marginBottom:16 }}>
                <div className="spinner" style={{ margin:'0 auto 12px' }}/>
                <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'1rem' }}>🔍 Analysing your image...</div>
                <div style={{ color:'var(--gray)', fontSize:'0.84rem', marginTop:4 }}>AI is scanning your photo for ingredients</div>
              </div>
            )}

            {/* Detected ingredients */}
            {(stage === 'detected' || stage === 'generating') && (
              <div style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:14, padding:'20px', marginBottom:16 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                  <span style={{ fontSize:'1.3rem' }}>🥦</span>
                  <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.95rem' }}>
                    Detected {ingredients.length} Ingredients
                  </div>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:16 }}>
                  {ingredients.map((ing, i) => (
                    <div key={i} style={{ background:'var(--primary-pale)', border:'1.5px solid var(--primary)', color:'var(--primary)', padding:'5px 14px', borderRadius:50, fontSize:'0.84rem', fontWeight:700, display:'flex', alignItems:'center', gap:6 }}>
                      <FaLeaf size={10}/> {ing}
                    </div>
                  ))}
                </div>
                {stage === 'generating' ? (
                  <div style={{ textAlign:'center', padding:'10px 0' }}>
                    <div className="spinner" style={{ margin:'0 auto 10px' }}/>
                    <div style={{ fontWeight:800, color:'var(--dark)' }}>👨‍🍳 Creating your recipe...</div>
                    <div style={{ color:'var(--gray)', fontSize:'0.82rem', marginTop:3 }}>Generating a delicious dish from your ingredients</div>
                  </div>
                ) : (
                  <button onClick={generateRecipe} className="btn btn-primary btn-full" style={{ fontSize:'0.95rem', fontWeight:900 }}>
                    <FaUtensils size={14}/> Generate Recipe from These Ingredients
                  </button>
                )}
              </div>
            )}

            {/* Initial detect button */}
            {stage === 'upload' && (
              <button onClick={detectIngredients} className="btn btn-primary btn-full" style={{ fontSize:'1rem', fontWeight:900, padding:'14px' }}>
                <FaCamera size={15}/> Detect Ingredients from Photo
              </button>
            )}

            {/* Error state */}
            {stage === 'error' && (
              <div style={{ background:'#fff5f5', border:'1.5px solid #ffaaaa', borderRadius:12, padding:'18px 20px', marginBottom:14, textAlign:'center' }}>
                <div style={{ fontWeight:800, color:'#c0392b', marginBottom:8, fontSize:'0.95rem' }}>❌ {errorMsg}</div>
                <div style={{ color:'var(--gray)', fontSize:'0.8rem', marginBottom:12 }}>
                  Make sure <code>HF_API_KEY</code> is set in <code>backend/.env</code><br/>
                  Get your free token at: <strong>https://huggingface.co/settings/tokens</strong>
                </div>
                <button onClick={() => { setStage(ingredients.length ? 'detected' : 'upload'); setErrorMsg(''); }} className="btn btn-outline btn-sm">
                  <FaRedo size={11}/> Try Again
                </button>
              </div>
            )}

            {/* Recipe result */}
            {stage === 'done' && recipe && (
              <div style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:16, overflow:'hidden', marginTop:4 }}>

                {/* Recipe header */}
                <div style={{ background:'linear-gradient(135deg,#7b1818,#c0392b)', padding:'24px 24px 20px' }}>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:10 }}>
                    {recipe.diet && (
                      <span style={{ background:'rgba(255,255,255,0.2)', color:'white', padding:'3px 12px', borderRadius:20, fontSize:'0.75rem', fontWeight:700 }}>
                        🌿 {recipe.diet}
                      </span>
                    )}
                    {recipe.difficulty && (
                      <span style={{ background:'rgba(255,255,255,0.2)', color:'white', padding:'3px 12px', borderRadius:20, fontSize:'0.75rem', fontWeight:700 }}>
                        📊 {recipe.difficulty}
                      </span>
                    )}
                  </div>
                  <h2 style={{ fontFamily:'var(--font-display)', fontSize:'1.6rem', fontWeight:900, color:'white', margin:'0 0 8px' }}>
                    {recipe.name}
                  </h2>
                  <p style={{ color:'rgba(255,255,255,0.88)', fontSize:'0.9rem', margin:0, lineHeight:1.5 }}>
                    {recipe.description}
                  </p>
                </div>

                {/* Stats bar */}
                <div style={{ display:'flex', borderBottom:'1.5px solid var(--border)' }}>
                  {[
                    { icon:<FaClock size={13}/>,              label:'Prep',     value: recipe.prepTime  || '—' },
                    { icon:<FaFire  size={13}/>,              label:'Cook',     value: recipe.cookTime  || '—' },
                    { icon:<span style={{fontSize:'0.9rem'}}>🍽️</span>, label:'Serves', value: recipe.servings || '—' },
                    { icon:<FaFire  size={13}/>,              label:'Calories', value: recipe.calories ? `${recipe.calories} kcal` : '—' },
                  ].map((s, i) => (
                    <div key={i} style={{ flex:1, padding:'12px 6px', textAlign:'center', borderRight: i < 3 ? '1px solid var(--border)' : 'none' }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:4, color:'var(--primary)', marginBottom:3 }}>{s.icon}</div>
                      <div style={{ fontWeight:900, color:'var(--dark)', fontSize:'0.85rem' }}>{s.value}</div>
                      <div style={{ fontSize:'0.68rem', color:'var(--gray)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.4px' }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                <div style={{ padding:'20px 22px' }}>
                  {/* Ingredients */}
                  <div style={{ marginBottom:22 }}>
                    <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.95rem', marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
                      <FaLeaf size={14} color="var(--primary)"/> Ingredients
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px 16px' }}>
                      {(recipe.ingredients || []).map((ing, i) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 10px', background:'var(--bg)', borderRadius:8 }}>
                          <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--primary)', flexShrink:0 }}/>
                          <span style={{ fontSize:'0.84rem', color:'var(--dark)', fontWeight:600 }}>
                            <strong>{ing.amount}</strong> {ing.item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Steps */}
                  <div style={{ marginBottom:18 }}>
                    <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.95rem', marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
                      <FaUtensils size={13} color="var(--primary)"/> Instructions
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {(recipe.steps || []).map((step, i) => (
                        <div key={i} style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                          <div style={{ width:28, height:28, borderRadius:'50%', background:'var(--primary)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:'0.8rem', flexShrink:0, marginTop:1 }}>
                            {i + 1}
                          </div>
                          <div style={{ fontSize:'0.88rem', color:'var(--dark)', lineHeight:1.6, paddingTop:4 }}>
                            {step.replace(/^Step \d+:\s*/i, '')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chef's tip */}
                  {recipe.tips && (
                    <div style={{ background:'#fff8e1', border:'1.5px solid #ffe082', borderRadius:10, padding:'12px 16px', marginBottom:16 }}>
                      <div style={{ fontWeight:800, color:'#e65100', fontSize:'0.85rem', marginBottom:4 }}>💡 Chef's Tip</div>
                      <div style={{ fontSize:'0.84rem', color:'#555', lineHeight:1.5 }}>{recipe.tips}</div>
                    </div>
                  )}

                  <button onClick={reset} className="btn btn-outline btn-full" style={{ fontWeight:800 }}>
                    <FaCamera size={13}/> Try Another Photo
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* How it works — shown only on empty upload screen */}
        {stage === 'upload' && !image && (
          <div style={{ marginTop:24, display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
            {[
              { emoji:'📸', title:'Upload Photo',     desc:'Take a photo of your fridge, ingredients, or any food item' },
              { emoji:'🔍', title:'AI Detects Items', desc:'Computer vision scans your image and lists every ingredient found' },
              { emoji:'🍳', title:'Get Full Recipe',  desc:'AI generates a recipe with steps, timings and calorie count' },
            ].map((c, i) => (
              <div key={i} style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:14, padding:'18px 14px', textAlign:'center' }}>
                <div style={{ fontSize:'2rem', marginBottom:8 }}>{c.emoji}</div>
                <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.9rem', marginBottom:5 }}>{c.title}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--gray)', lineHeight:1.5 }}>{c.desc}</div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default ImageToRecipePage;
