const Recipe = require('../models/Recipe');
const User   = require('../models/User');

// GET all recipes
exports.getRecipes = async (req, res, next) => {
  try {
    const { search, category, difficulty, sort, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };
    if (search) {
      query.$or = [
        { title:       { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags:        { $in: [new RegExp(search, 'i')] } },
      ];
    }
    if (category)   query.category   = category;
    if (difficulty) query.difficulty = difficulty;
    const sortMap = { newest: { createdAt: -1 }, popular: { views: -1 }, liked: { likes: -1 } };
    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Recipe.countDocuments(query);
    const recipes = await Recipe.find(query).populate('author','name').sort(sortMap[sort] || sortMap.newest).skip(skip).limit(parseInt(limit)).lean();
    res.json({ success:true, recipes, total, totalPages: Math.ceil(total/parseInt(limit)), currentPage: parseInt(page) });
  } catch (err) { next(err); }
};

// GET single recipe
exports.getRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate('author','name');
    if (!recipe?.isActive) return res.status(404).json({ success:false, message:'Recipe not found' });
    recipe.views += 1;
    await recipe.save({ validateBeforeSave: false });
    res.json({ success:true, recipe });
  } catch (err) { next(err); }
};

// INGREDIENT SEARCH
exports.searchByIngredients = async (req, res, next) => {
  try {
    const { ingredients } = req.body;
    if (!ingredients?.length)
      return res.status(400).json({ success:false, message:'Please provide at least one ingredient' });

    const userIngs = ingredients.map(i => i.toLowerCase().trim()).filter(Boolean);
    const all = await Recipe.find({ isActive:true }).populate('author','name').lean();

    const results = all.map(recipe => {
      const rIngs = recipe.ingredients.map(i => i.name.toLowerCase());
      let matchCount = 0;
      const matchedList = [], missingList = [];
      userIngs.forEach(ui => {
        const found = rIngs.some(ri => ri.includes(ui) || ui.includes(ri));
        if (found) { matchCount++; matchedList.push(ui); }
      });
      rIngs.forEach(ri => {
        const found = userIngs.some(ui => ri.includes(ui) || ui.includes(ri));
        if (!found) missingList.push(ri);
      });
      return { ...recipe, matchCount, matchPercent: Math.round((matchCount/userIngs.length)*100), matchedList, missingList };
    });

    const matched = results.filter(r => r.matchCount > 0).sort((a,b) => b.matchPercent - a.matchPercent);
    res.json({ success:true, count:matched.length, searchedIngredients:userIngs, recipes:matched });
  } catch (err) { next(err); }
};

// CREATE recipe
exports.createRecipe = async (req, res, next) => {
  try {
    const data = { ...req.body, author: req.user.id };
    if (req.file) data.image = `http://localhost:5000/uploads/${req.file.filename}`;
    ['ingredients','instructions','tags'].forEach(f => {
      if (typeof data[f] === 'string') { try { data[f] = JSON.parse(data[f]); } catch {} }
    });
    ['cookTime','prepTime','servings'].forEach(f => { if (data[f]) data[f] = parseInt(data[f]); });
    const recipe = await Recipe.create(data);
    await recipe.populate('author','name');
    res.status(201).json({ success:true, recipe });
  } catch (err) { next(err); }
};

// UPDATE recipe — author OR admin can edit
// This allows admin to edit default recipes seeded by admin account
exports.updateRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe?.isActive) return res.status(404).json({ success:false, message:'Recipe not found' });

    // Allow: recipe author OR admin role
    const isAuthor = recipe.author.toString() === req.user.id;
    const isAdmin  = req.user.role === 'admin';
    if (!isAuthor && !isAdmin)
      return res.status(403).json({ success:false, message:'Not authorized to edit this recipe' });

    const data = { ...req.body };
    if (req.file) data.image = `http://localhost:5000/uploads/${req.file.filename}`;
    ['ingredients','instructions','tags'].forEach(f => {
      if (typeof data[f] === 'string') { try { data[f] = JSON.parse(data[f]); } catch {} }
    });
    ['cookTime','prepTime','servings'].forEach(f => { if (data[f]) data[f] = parseInt(data[f]); });

    const updated = await Recipe.findByIdAndUpdate(req.params.id, data, { new:true }).populate('author','name');
    res.json({ success:true, recipe:updated });
  } catch (err) { next(err); }
};

// DELETE recipe — author OR admin
exports.deleteRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe?.isActive) return res.status(404).json({ success:false, message:'Recipe not found' });
    const isAuthor = recipe.author.toString() === req.user.id;
    const isAdmin  = req.user.role === 'admin';
    if (!isAuthor && !isAdmin)
      return res.status(403).json({ success:false, message:'Not authorized' });
    recipe.isActive = false;
    await recipe.save();
    res.json({ success:true, message:'Recipe deleted' });
  } catch (err) { next(err); }
};

exports.toggleLike = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe?.isActive) return res.status(404).json({ success:false, message:'Recipe not found' });
    const isLiked = recipe.likes.includes(req.user.id);
    if (isLiked) recipe.likes = recipe.likes.filter(id => id.toString() !== req.user.id);
    else recipe.likes.push(req.user.id);
    await recipe.save({ validateBeforeSave:false });
    res.json({ success:true, liked:!isLiked, likesCount:recipe.likes.length });
  } catch (err) { next(err); }
};

exports.toggleSave = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const isSaved = user.savedRecipes.includes(req.params.id);
    if (isSaved) user.savedRecipes = user.savedRecipes.filter(id => id.toString() !== req.params.id);
    else user.savedRecipes.push(req.params.id);
    await user.save({ validateBeforeSave:false });
    res.json({ success:true, saved:!isSaved });
  } catch (err) { next(err); }
};

exports.getPopular = async (req, res, next) => {
  try {
    const recipes = await Recipe.find({ isActive:true }).populate('author','name').sort({ views:-1 }).limit(6).lean();
    res.json({ success:true, recipes });
  } catch (err) { next(err); }
};
