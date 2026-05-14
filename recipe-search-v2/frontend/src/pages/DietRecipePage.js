import React, { useState, useEffect } from 'react';
import { FaLeaf, FaFire, FaClock, FaUtensils, FaFilter, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import toast from 'react-hot-toast';
import API from '../utils/api';

const DietRecipePage = () => {
  const [diets,        setDiets]        = useState([]);
  const [selectedDiet, setSelectedDiet] = useState(null);
  const [maxCalories,  setMaxCalories]  = useState('');
  const [recipes,      setRecipes]      = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [searched,     setSearched]     = useState(false);
  const [expandedIdx,  setExpandedIdx]  = useState(null);

  // Load diet options on mount
  useEffect(() => {
    API.get('/ai/diet-options')
      .then(({ data }) => setDiets(data.diets || []))
      .catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!selectedDiet) { toast.error('Please select a diet type first'); return; }
    setLoading(true); setSearched(false);
    try {
      const { data } = await API.post('/ai/diet-recipes', {
        diet:        selectedDiet.id,
        maxCalories: maxCalories ? parseInt(maxCalories) : null,
      });
      setRecipes(data.recipes || []);
      setSearched(true);
      setExpandedIdx(null);
      if (data.recipes?.length === 0) {
        toast.error(data.message || 'No recipes found. Try a higher calorie limit.');
      } else {
        toast.success(`✅ Found ${data.recipes.length} ${selectedDiet.label} recipes!`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load recipes');
    } finally { setLoading(false); }
  };

  const diffColor = { Easy:'#2e7d32', Medium:'#e65100', Hard:'#c0392b' };
  const dietColor = selectedDiet?.color || 'var(--primary)';

  return (
    <div style={{ background:'var(--bg)', minHeight:'calc(100vh - 66px)', padding:'32px 16px' }}>
      <div style={{ maxWidth:760, margin:'0 auto' }}>

        {/* ── Header ── */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:64, height:64, background:'linear-gradient(135deg,#1b5e20,#2e7d32)', borderRadius:'50%', boxShadow:'0 4px 18px rgba(46,125,50,.35)', marginBottom:14 }}>
            <FaLeaf size={26} color="white"/>
          </div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'2rem', fontWeight:900, color:'var(--dark)', margin:0 }}>
            🥗 Diet-Based Recipe Generator
          </h1>
          <p style={{ color:'var(--gray)', marginTop:8, fontSize:'0.95rem' }}>
            Choose your diet type, set a calorie limit, and get personalised recipes instantly
          </p>
        </div>

        {/* ── Diet selector ── */}
        <div style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:16, padding:'20px 22px', marginBottom:18 }}>
          <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.95rem', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
            <FaFilter size={14} color="var(--primary)"/> Choose Your Diet Type
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12 }}>
            {diets.map(d => {
              const active = selectedDiet?.id === d.id;
              return (
                <div key={d.id} onClick={() => { setSelectedDiet(d); setSearched(false); setRecipes([]); }}
                  style={{
                    border:`2px solid ${active ? d.color : 'var(--border)'}`,
                    borderRadius:12, padding:'14px 16px', cursor:'pointer',
                    background: active ? d.color + '12' : 'white',
                    transition:'all 0.2s',
                    position:'relative',
                  }}>
                  {active && (
                    <div style={{ position:'absolute', top:8, right:10, width:20, height:20, borderRadius:'50%', background:d.color, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <span style={{ color:'white', fontSize:'0.7rem', fontWeight:900 }}>✓</span>
                    </div>
                  )}
                  <div style={{ fontSize:'1.8rem', marginBottom:6 }}>{d.emoji}</div>
                  <div style={{ fontWeight:800, color: active ? d.color : 'var(--dark)', fontSize:'0.95rem', marginBottom:3 }}>{d.label}</div>
                  <div style={{ fontSize:'0.76rem', color:'var(--gray)', lineHeight:1.4 }}>{d.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Calorie filter ── */}
        <div style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:16, padding:'18px 22px', marginBottom:18 }}>
          <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.95rem', marginBottom:6, display:'flex', alignItems:'center', gap:8 }}>
            <FaFire size={14} color="#e65100"/> Calorie Limit <span style={{ fontWeight:400, color:'var(--gray)', fontSize:'0.82rem' }}>(optional)</span>
          </div>
          <div style={{ color:'var(--gray)', fontSize:'0.8rem', marginBottom:14 }}>
            Filter recipes by maximum calories per serving. Leave blank to see all recipes.
          </div>

          {/* Quick calorie presets */}
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:14 }}>
            {[
              { label:'Any',    val:'' },
              { label:'≤ 200',  val:'200' },
              { label:'≤ 300',  val:'300' },
              { label:'≤ 400',  val:'400' },
              { label:'≤ 500',  val:'500' },
            ].map(p => {
              const active = maxCalories === p.val;
              return (
                <button key={p.val} onClick={() => setMaxCalories(p.val)} style={{
                  padding:'6px 16px', border:'1.5px solid',
                  borderColor: active ? '#e65100' : 'var(--border)',
                  borderRadius:20,
                  background: active ? '#fff3e0' : 'white',
                  color:       active ? '#e65100' : 'var(--gray)',
                  fontWeight:700, fontSize:'0.82rem', cursor:'pointer',
                  fontFamily:'var(--font-body)', transition:'all 0.15s',
                }}>
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Custom calorie input */}
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <input
              type="number" min="100" max="2000"
              placeholder="Or type custom limit e.g. 350"
              value={maxCalories}
              onChange={e => setMaxCalories(e.target.value)}
              style={{
                flex:1, padding:'10px 16px', border:'2px solid var(--border)',
                borderRadius:50, fontFamily:'var(--font-body)', fontSize:'0.9rem',
                outline:'none', color:'var(--dark)',
              }}
            />
            <span style={{ color:'var(--gray)', fontSize:'0.85rem', fontWeight:700, whiteSpace:'nowrap' }}>kcal / serving</span>
          </div>
        </div>

        {/* ── Generate button ── */}
        <button
          onClick={handleGenerate}
          disabled={loading || !selectedDiet}
          className="btn btn-primary btn-full"
          style={{ padding:'14px', fontSize:'1rem', fontWeight:900, marginBottom:24, opacity: selectedDiet ? 1 : 0.55 }}>
          {loading ? (
            <><div className="spinner" style={{ width:18, height:18, borderWidth:2 }}/> Finding Recipes...</>
          ) : (
            <><FaUtensils size={15}/> Generate {selectedDiet?.label || 'Diet'} Recipes</>
          )}
        </button>

        {/* ── Results ── */}
        {searched && recipes.length === 0 && (
          <div className="empty-state">
            <div className="empty-emoji">🥗</div>
            <h3 className="empty-title">No recipes found</h3>
            <p className="empty-text">Try selecting <strong>Any</strong> calories or increasing your calorie limit.</p>
          </div>
        )}

        {recipes.length > 0 && (
          <div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'1rem' }}>
                {recipes.length} {selectedDiet?.label} Recipe{recipes.length > 1 ? 's' : ''}
                {maxCalories && <span style={{ color:'var(--gray)', fontWeight:600, fontSize:'0.85rem', marginLeft:8 }}>under {maxCalories} kcal</span>}
              </div>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {recipes.map((recipe, idx) => {
                const expanded = expandedIdx === idx;
                const dc       = diffColor[recipe.difficulty] || 'var(--gray)';
                return (
                  <div key={idx} style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:16, overflow:'hidden', transition:'box-shadow 0.2s', boxShadow: expanded ? '0 8px 24px rgba(0,0,0,0.1)' : 'none' }}>

                    {/* Card header */}
                    <div style={{ padding:'18px 20px', cursor:'pointer' }} onClick={() => setExpandedIdx(expanded ? null : idx)}>
                      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
                        <div style={{ flex:1 }}>
                          {/* Badges */}
                          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
                            <span style={{ background: dietColor + '18', color: dietColor, padding:'2px 10px', borderRadius:20, fontSize:'0.72rem', fontWeight:700 }}>
                              {selectedDiet?.emoji} {recipe.diet}
                            </span>
                            <span style={{ background: dc + '18', color: dc, padding:'2px 10px', borderRadius:20, fontSize:'0.72rem', fontWeight:700 }}>
                              {recipe.difficulty}
                            </span>
                          </div>

                          <div style={{ fontFamily:'var(--font-display)', fontSize:'1.15rem', fontWeight:800, color:'var(--dark)', marginBottom:5 }}>
                            {recipe.name}
                          </div>
                          <div style={{ fontSize:'0.84rem', color:'var(--gray)', lineHeight:1.5, marginBottom:10 }}>
                            {recipe.description}
                          </div>

                          {/* Stats row */}
                          <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:'0.8rem', color:'var(--gray)' }}>
                              <FaClock size={11} color="var(--primary)"/>
                              <span>Prep: <strong>{recipe.prepTime}</strong></span>
                            </div>
                            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:'0.8rem', color:'var(--gray)' }}>
                              <FaFire size={11} color="#e65100"/>
                              <span>Cook: <strong>{recipe.cookTime}</strong></span>
                            </div>
                            <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:'0.8rem', color:'var(--gray)' }}>
                              <span>🍽️</span>
                              <span>Serves: <strong>{recipe.servings}</strong></span>
                            </div>
                            {/* Calorie badge — prominent */}
                            <div style={{ display:'flex', alignItems:'center', gap:5, background:'#fff3e0', border:'1.5px solid #ffcc80', borderRadius:20, padding:'3px 10px' }}>
                              <FaFire size={10} color="#e65100"/>
                              <span style={{ fontSize:'0.8rem', fontWeight:800, color:'#e65100' }}>{recipe.calories} kcal</span>
                            </div>
                          </div>
                        </div>

                        {/* Expand toggle */}
                        <div style={{ color:'var(--gray)', flexShrink:0, marginTop:4 }}>
                          {expanded ? <FaChevronUp size={16}/> : <FaChevronDown size={16}/>}
                        </div>
                      </div>
                    </div>

                    {/* Expandable details */}
                    {expanded && (
                      <div style={{ borderTop:'1.5px solid var(--border)', padding:'18px 20px' }}>

                        {/* Ingredients */}
                        <div style={{ marginBottom:18 }}>
                          <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.9rem', marginBottom:10, display:'flex', alignItems:'center', gap:7 }}>
                            <FaLeaf size={13} color={dietColor}/> Ingredients
                          </div>
                          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px 14px' }}>
                            {recipe.ingredients.map((ing, i) => (
                              <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 10px', background:'var(--bg)', borderRadius:8 }}>
                                <div style={{ width:6, height:6, borderRadius:'50%', background:dietColor, flexShrink:0 }}/>
                                <span style={{ fontSize:'0.82rem', color:'var(--dark)', fontWeight:600 }}>
                                  <strong>{ing.amount}</strong> {ing.item}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Steps */}
                        <div style={{ marginBottom:14 }}>
                          <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.9rem', marginBottom:10, display:'flex', alignItems:'center', gap:7 }}>
                            <FaUtensils size={12} color={dietColor}/> Instructions
                          </div>
                          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                            {recipe.steps.map((step, i) => (
                              <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                                <div style={{ width:26, height:26, borderRadius:'50%', background:dietColor, color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:'0.78rem', flexShrink:0 }}>
                                  {i + 1}
                                </div>
                                <div style={{ fontSize:'0.86rem', color:'var(--dark)', lineHeight:1.6, paddingTop:3 }}>
                                  {step.replace(/^Step \d+:\s*/i, '')}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Tip */}
                        {recipe.tips && (
                          <div style={{ background:'#fff8e1', border:'1.5px solid #ffe082', borderRadius:10, padding:'10px 14px' }}>
                            <span style={{ fontWeight:800, color:'#e65100', fontSize:'0.82rem' }}>💡 Tip: </span>
                            <span style={{ fontSize:'0.82rem', color:'#555' }}>{recipe.tips}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* How it works — shown before search */}
        {!searched && !loading && (
          <div style={{ marginTop:8, display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
            {[
              { emoji:'🥦', title:'Pick Your Diet',    desc:'Choose from Vegetarian, Vegan, Keto, or Low-Calorie' },
              { emoji:'⚖️', title:'Set Calorie Limit', desc:'Filter recipes by your daily calorie goal per serving' },
              { emoji:'🍳', title:'Get Recipes',       desc:'Instantly see matching recipes with full instructions' },
            ].map((c, i) => (
              <div key={i} style={{ background:'white', border:'1.5px solid var(--border)', borderRadius:14, padding:'16px 12px', textAlign:'center' }}>
                <div style={{ fontSize:'1.8rem', marginBottom:7 }}>{c.emoji}</div>
                <div style={{ fontWeight:800, color:'var(--dark)', fontSize:'0.88rem', marginBottom:4 }}>{c.title}</div>
                <div style={{ fontSize:'0.76rem', color:'var(--gray)', lineHeight:1.5 }}>{c.desc}</div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default DietRecipePage;
