const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: {
    type: String, required: true,
    enum: ['Vegetarian', 'Non-Vegetarian', 'Dessert', 'Fast Food', 'Breakfast', 'Soup', 'Beverage'],
  },
  ingredients: [{
    name:     { type: String, required: true, lowercase: true, trim: true },
    quantity: { type: String, required: true },
  }],
  instructions: [{
    step:        { type: Number },
    description: { type: String, required: true },
  }],
  cookTime:   { type: Number, required: true },
  prepTime:   { type: Number, required: true },
  servings:   { type: Number, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
  image:      { type: String, default: '' },
  tags:       [{ type: String, lowercase: true }],
  likes:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views:      { type: Number, default: 0 },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true, toJSON: { virtuals: true } });

recipeSchema.virtual('totalTime').get(function () {
  return this.prepTime + this.cookTime;
});

recipeSchema.index({ title: 'text', description: 'text', tags: 'text' });
recipeSchema.index({ 'ingredients.name': 1 });
recipeSchema.index({ category: 1 });

module.exports = mongoose.model('Recipe', recipeSchema);
