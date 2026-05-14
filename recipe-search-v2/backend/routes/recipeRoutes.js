const express = require('express');
const router  = express.Router();
const {
  getRecipes, getRecipe, createRecipe, updateRecipe,
  deleteRecipe, toggleLike, toggleSave, getPopular, searchByIngredients,
} = require('../controllers/recipeController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/popular',               getPopular);
router.post('/search-by-ingredients', searchByIngredients);
router.get('/',                       optionalAuth, getRecipes);
router.get('/:id',                    optionalAuth, getRecipe);
router.post('/',                      protect, upload.single('image'), createRecipe);
router.put('/:id',                    protect, upload.single('image'), updateRecipe);
router.delete('/:id',                 protect, deleteRecipe);
router.post('/:id/like',              protect, toggleLike);
router.post('/:id/save',              protect, toggleSave);
module.exports = router;
