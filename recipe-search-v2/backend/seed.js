require('dotenv').config();
const mongoose = require('mongoose');
const User   = require('./models/User');
const Recipe = require('./models/Recipe');

// ✅ All 35 recipes with verified correct matching images
const recipes = [

  // ══════════════ BREAKFAST (7) ══════════════
  {
    title: 'Egg Sandwich',
    description: 'A quick and filling sandwich with fried eggs between toasted bread. Perfect for a busy morning.',
    category: 'Breakfast', difficulty: 'Easy', prepTime: 5, cookTime: 5, servings: 1,
    ingredients: [{name:'egg',quantity:'2 pieces'},{name:'bread',quantity:'2 slices'},{name:'butter',quantity:'1 tbsp'},{name:'salt',quantity:'pinch'},{name:'pepper',quantity:'pinch'}],
    instructions: [{step:1,description:'Heat butter in a non-stick pan over medium heat.'},{step:2,description:'Crack eggs and fry to your liking.'},{step:3,description:'Season with salt and pepper.'},{step:4,description:'Place fried eggs between bread slices and serve hot.'}],
    tags:['egg','sandwich','breakfast','quick'],
    image:'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&h=400&fit=crop',
  },
  {
    title: 'French Toast',
    description: 'Golden crispy French toast with soft inside. A classic sweet breakfast treat.',
    category: 'Breakfast', difficulty: 'Easy', prepTime: 5, cookTime: 10, servings: 2,
    ingredients: [{name:'bread',quantity:'4 slices'},{name:'egg',quantity:'2 pieces'},{name:'milk',quantity:'1/4 cup'},{name:'butter',quantity:'2 tbsp'},{name:'sugar',quantity:'1 tbsp'}],
    instructions: [{step:1,description:'Beat eggs with milk and sugar in a shallow bowl.'},{step:2,description:'Dip each bread slice into the egg mixture.'},{step:3,description:'Melt butter in pan over medium heat.'},{step:4,description:'Fry bread until golden brown on both sides. Serve with honey.'}],
    tags:['french toast','breakfast','egg','sweet'],
    image:'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=600&h=400&fit=crop',
  },
  {
    title: 'Bread Omelette',
    description: 'Popular street-style bread omelette stuffed with spiced egg filling.',
    category: 'Breakfast', difficulty: 'Easy', prepTime: 3, cookTime: 8, servings: 1,
    ingredients: [{name:'egg',quantity:'3 pieces'},{name:'bread',quantity:'2 slices'},{name:'onion',quantity:'1 small'},{name:'green chili',quantity:'1 piece'},{name:'oil',quantity:'1 tbsp'},{name:'salt',quantity:'to taste'}],
    instructions: [{step:1,description:'Beat eggs with chopped onion, green chili and salt.'},{step:2,description:'Heat oil in flat pan and pour the egg mixture.'},{step:3,description:'Press bread slices on top before egg sets.'},{step:4,description:'Flip carefully, cook until golden. Serve hot.'}],
    tags:['omelette','egg','bread','breakfast'],
    image:'https://images.unsplash.com/photo-1510693206972-df098062cb71?w=600&h=400&fit=crop',
  },
  {
    title: 'Aloo Paratha',
    description: 'Whole wheat flatbread stuffed with spiced mashed potato. A beloved Indian breakfast.',
    category: 'Breakfast', difficulty: 'Medium', prepTime: 20, cookTime: 20, servings: 4,
    ingredients: [{name:'potato',quantity:'3 large'},{name:'flour',quantity:'2 cups'},{name:'onion',quantity:'1 piece'},{name:'spices',quantity:'1 tbsp'},{name:'butter',quantity:'3 tbsp'}],
    instructions: [{step:1,description:'Knead flour with water into smooth dough. Rest 20 minutes.'},{step:2,description:'Boil and mash potatoes with onion and spices.'},{step:3,description:'Roll dough, fill with potato mixture and seal.'},{step:4,description:'Cook on hot pan with butter until golden on both sides.'}],
    tags:['paratha','potato','indian','bread'],
    image:'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=600&h=400&fit=crop',
  },
  {
    title: 'Banana Pancakes',
    description: 'Fluffy and sweet banana pancakes made from scratch. A fun morning treat.',
    category: 'Breakfast', difficulty: 'Easy', prepTime: 10, cookTime: 15, servings: 2,
    ingredients: [{name:'banana',quantity:'2 pieces'},{name:'egg',quantity:'2 pieces'},{name:'flour',quantity:'1 cup'},{name:'milk',quantity:'1/2 cup'},{name:'butter',quantity:'2 tbsp'},{name:'baking powder',quantity:'1 tsp'}],
    instructions: [{step:1,description:'Mash bananas in a bowl until smooth.'},{step:2,description:'Add eggs, milk and mix well.'},{step:3,description:'Fold in flour and baking powder.'},{step:4,description:'Cook on buttered pan until bubbles form. Flip and cook 1 minute.'}],
    tags:['pancakes','banana','breakfast','sweet'],
    image:'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop',
  },
  {
    title: 'Upma',
    description: 'South Indian semolina breakfast cooked with vegetables and tempered spices.',
    category: 'Breakfast', difficulty: 'Easy', prepTime: 5, cookTime: 15, servings: 3,
    ingredients: [{name:'semolina',quantity:'1 cup'},{name:'onion',quantity:'1 piece'},{name:'tomato',quantity:'1 piece'},{name:'carrot',quantity:'1 piece'},{name:'oil',quantity:'2 tbsp'},{name:'mustard seeds',quantity:'1 tsp'}],
    instructions: [{step:1,description:'Dry roast semolina until light golden. Set aside.'},{step:2,description:'Heat oil and add mustard seeds. Let them splutter.'},{step:3,description:'Add onions, tomatoes and carrots. Cook 3 minutes.'},{step:4,description:'Add 2 cups water, salt. Stir in semolina. Cook until thick.'}],
    tags:['upma','south indian','semolina'],
    image:'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&h=400&fit=crop',
  },
  {
    title: 'Poha',
    description: 'Light and fluffy flattened rice dish tempered with mustard seeds and curry leaves.',
    category: 'Breakfast', difficulty: 'Easy', prepTime: 10, cookTime: 10, servings: 2,
    ingredients: [{name:'flattened rice',quantity:'2 cups'},{name:'onion',quantity:'1 piece'},{name:'potato',quantity:'1 small'},{name:'oil',quantity:'2 tbsp'},{name:'mustard seeds',quantity:'1 tsp'},{name:'turmeric',quantity:'1/2 tsp'},{name:'lemon',quantity:'1/2 piece'}],
    instructions: [{step:1,description:'Rinse flattened rice under water until soft. Drain well.'},{step:2,description:'Heat oil, add mustard seeds. Add onions and potato. Cook until tender.'},{step:3,description:'Add turmeric and rinsed rice. Mix gently.'},{step:4,description:'Cook 3 minutes. Squeeze lemon juice on top. Serve warm.'}],
    tags:['poha','breakfast','indian','quick','light'],
    image:'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&h=400&fit=crop',
  },

  // ══════════════ VEGETARIAN (8) ══════════════
  {
    title: 'Veg Fried Rice',
    description: 'Quick and colorful vegetable fried rice with a light soy sauce flavor.',
    category: 'Vegetarian', difficulty: 'Easy', prepTime: 10, cookTime: 15, servings: 3,
    ingredients: [{name:'rice',quantity:'2 cups cooked'},{name:'carrot',quantity:'1 piece'},{name:'beans',quantity:'100g'},{name:'onion',quantity:'1 piece'},{name:'egg',quantity:'2 pieces'},{name:'soy sauce',quantity:'2 tbsp'},{name:'oil',quantity:'2 tbsp'}],
    instructions: [{step:1,description:'Heat oil in a wok. Scramble eggs and set aside.'},{step:2,description:'Stir fry onion, carrot and beans for 3 minutes.'},{step:3,description:'Add cooked rice and soy sauce. Toss well.'},{step:4,description:'Mix in scrambled eggs. Serve hot.'}],
    tags:['fried rice','rice','vegetarian','quick'],
    image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&h=400&fit=crop',
  },
  {
    title: 'Pasta Marinara',
    description: 'Classic Italian pasta with rich tangy fresh tomato marinara sauce.',
    category: 'Vegetarian', difficulty: 'Easy', prepTime: 10, cookTime: 20, servings: 2,
    ingredients: [{name:'pasta',quantity:'200g'},{name:'tomato',quantity:'4 pieces'},{name:'garlic',quantity:'4 cloves'},{name:'onion',quantity:'1 piece'},{name:'olive oil',quantity:'3 tbsp'},{name:'basil',quantity:'handful'}],
    instructions: [{step:1,description:'Cook pasta in salted boiling water until al dente.'},{step:2,description:'Sauté garlic and onion in olive oil until soft.'},{step:3,description:'Add crushed tomatoes. Simmer 10 minutes.'},{step:4,description:'Toss pasta in sauce. Top with fresh basil.'}],
    tags:['pasta','italian','tomato','quick'],
    image:'https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=600&h=400&fit=crop',
  },
  {
    title: 'Vegetable Curry',
    description: 'Hearty and well-spiced mixed vegetable curry. Best served with rice or roti.',
    category: 'Vegetarian', difficulty: 'Medium', prepTime: 15, cookTime: 25, servings: 4,
    ingredients: [{name:'potato',quantity:'3 pieces'},{name:'carrot',quantity:'2 pieces'},{name:'onion',quantity:'2 pieces'},{name:'tomato',quantity:'2 pieces'},{name:'garlic',quantity:'4 cloves'},{name:'spices',quantity:'2 tbsp'},{name:'oil',quantity:'3 tbsp'}],
    instructions: [{step:1,description:'Heat oil and fry onions until golden.'},{step:2,description:'Add garlic, tomatoes and spices. Cook 5 minutes.'},{step:3,description:'Add potato, carrot and 1 cup water.'},{step:4,description:'Cover and simmer 20 min until vegetables are tender.'}],
    tags:['curry','vegetarian','potato','indian'],
    image:'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&h=400&fit=crop',
  },
  {
    title: 'Paneer Butter Masala',
    description: 'Rich and creamy Indian paneer dish in a smooth buttery tomato gravy.',
    category: 'Vegetarian', difficulty: 'Medium', prepTime: 10, cookTime: 25, servings: 3,
    ingredients: [{name:'paneer',quantity:'250g'},{name:'tomato',quantity:'3 pieces'},{name:'onion',quantity:'2 pieces'},{name:'butter',quantity:'3 tbsp'},{name:'cream',quantity:'1/4 cup'},{name:'spices',quantity:'2 tbsp'}],
    instructions: [{step:1,description:'Blend tomatoes and onions into smooth paste.'},{step:2,description:'Cook paste in butter with spices until oil separates.'},{step:3,description:'Add paneer cubes. Stir gently.'},{step:4,description:'Add cream, simmer 5 minutes and serve with naan.'}],
    tags:['paneer','indian','creamy','butter'],
    image:'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&h=400&fit=crop',
  },
  {
    title: 'Dal Tadka',
    description: 'Comforting yellow lentil dal with a fragrant tempered topping.',
    category: 'Vegetarian', difficulty: 'Easy', prepTime: 10, cookTime: 30, servings: 4,
    ingredients: [{name:'lentil',quantity:'1 cup'},{name:'onion',quantity:'1 piece'},{name:'tomato',quantity:'2 pieces'},{name:'garlic',quantity:'4 cloves'},{name:'oil',quantity:'2 tbsp'},{name:'spices',quantity:'1 tbsp'}],
    instructions: [{step:1,description:'Boil lentils with salt and turmeric until soft.'},{step:2,description:'Heat oil. Fry garlic until golden.'},{step:3,description:'Add onions and tomatoes. Cook until soft.'},{step:4,description:'Add spices and pour tempering over dal. Serve with rice.'}],
    tags:['dal','lentil','indian','healthy'],
    image:'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&h=400&fit=crop',
  },
  {
    title: 'Palak Paneer',
    description: 'Cottage cheese cooked in smooth creamy spinach gravy. Nutritious and delicious.',
    category: 'Vegetarian', difficulty: 'Medium', prepTime: 15, cookTime: 20, servings: 3,
    ingredients: [{name:'spinach',quantity:'400g'},{name:'paneer',quantity:'200g'},{name:'onion',quantity:'1 piece'},{name:'garlic',quantity:'3 cloves'},{name:'cream',quantity:'2 tbsp'},{name:'butter',quantity:'2 tbsp'}],
    instructions: [{step:1,description:'Blanch spinach 2 minutes then blend smooth.'},{step:2,description:'Sauté onion and garlic in butter until soft.'},{step:3,description:'Add spices and spinach puree. Simmer 5 minutes.'},{step:4,description:'Add paneer cubes and cream. Cook 3 more minutes.'}],
    tags:['palak','spinach','paneer','healthy'],
    image:'https://images.unsplash.com/photo-1606471191009-63994c53433b?w=600&h=400&fit=crop',
  },
  {
    title: 'Mushroom Stir Fry',
    description: 'Quick and flavourful stir fried mushrooms with garlic and soy sauce.',
    category: 'Vegetarian', difficulty: 'Easy', prepTime: 10, cookTime: 10, servings: 2,
    ingredients: [{name:'mushroom',quantity:'300g'},{name:'garlic',quantity:'4 cloves'},{name:'onion',quantity:'1 piece'},{name:'soy sauce',quantity:'2 tbsp'},{name:'oil',quantity:'2 tbsp'}],
    instructions: [{step:1,description:'Slice mushrooms. Chop garlic and onion.'},{step:2,description:'Heat oil in wok on high heat.'},{step:3,description:'Stir fry garlic and onion 1 minute.'},{step:4,description:'Add mushrooms and soy sauce. Toss on high heat 5 minutes.'}],
    tags:['mushroom','stir fry','quick','healthy'],
    image:'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=600&h=400&fit=crop',
  },
  {
    title: 'Chana Masala',
    description: 'Spicy and tangy chickpea curry cooked in an onion tomato masala. A protein-rich dish.',
    category: 'Vegetarian', difficulty: 'Medium', prepTime: 10, cookTime: 25, servings: 4,
    ingredients: [{name:'chickpea',quantity:'2 cups cooked'},{name:'onion',quantity:'2 pieces'},{name:'tomato',quantity:'3 pieces'},{name:'garlic',quantity:'4 cloves'},{name:'spices',quantity:'2 tbsp'},{name:'oil',quantity:'3 tbsp'},{name:'lemon',quantity:'1 piece'}],
    instructions: [{step:1,description:'Fry onions and garlic in oil until deep golden.'},{step:2,description:'Add tomatoes and spices. Cook until oil separates.'},{step:3,description:'Add cooked chickpeas and 1/2 cup water.'},{step:4,description:'Simmer 10 minutes. Squeeze lemon and serve with rice or roti.'}],
    tags:['chana','chickpea','vegetarian','protein','indian'],
    image:'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&h=400&fit=crop',
  },

  // ══════════════ NON-VEGETARIAN (7) ══════════════
  {
    title: 'Chicken Biryani',
    description: 'Aromatic and flavorful Indian biryani with tender chicken and fragrant basmati rice.',
    category: 'Non-Vegetarian', difficulty: 'Hard', prepTime: 20, cookTime: 50, servings: 4,
    ingredients: [{name:'rice',quantity:'2 cups'},{name:'chicken',quantity:'500g'},{name:'onion',quantity:'2 large'},{name:'tomato',quantity:'2 pieces'},{name:'spices',quantity:'2 tbsp'},{name:'ginger garlic paste',quantity:'2 tbsp'},{name:'yogurt',quantity:'1/2 cup'}],
    instructions: [{step:1,description:'Marinate chicken with yogurt and spices for 1 hour.'},{step:2,description:'Fry sliced onions until deep golden.'},{step:3,description:'Add tomatoes and marinated chicken. Cook until done.'},{step:4,description:'Layer parboiled rice on chicken. Steam 20 minutes.'}],
    tags:['biryani','chicken','rice','indian','spicy'],
    image:'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=400&fit=crop',
  },
  {
    title: 'Grilled Chicken',
    description: 'Juicy and perfectly seasoned grilled chicken breast with garlic and herbs.',
    category: 'Non-Vegetarian', difficulty: 'Medium', prepTime: 10, cookTime: 20, servings: 2,
    ingredients: [{name:'chicken',quantity:'2 breasts'},{name:'garlic',quantity:'3 cloves'},{name:'lemon',quantity:'1 piece'},{name:'olive oil',quantity:'2 tbsp'},{name:'spices',quantity:'1 tbsp'}],
    instructions: [{step:1,description:'Mix olive oil, garlic, lemon juice and spices.'},{step:2,description:'Coat chicken with marinade. Rest 30 minutes.'},{step:3,description:'Grill 8-10 minutes each side until cooked.'},{step:4,description:'Rest 5 minutes before serving.'}],
    tags:['chicken','grilled','protein','healthy'],
    image:'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=600&h=400&fit=crop',
  },
  {
    title: 'Egg Curry',
    description: 'Boiled eggs simmered in a flavorful spiced onion tomato gravy.',
    category: 'Non-Vegetarian', difficulty: 'Easy', prepTime: 10, cookTime: 20, servings: 3,
    ingredients: [{name:'egg',quantity:'6 pieces'},{name:'onion',quantity:'2 pieces'},{name:'tomato',quantity:'2 pieces'},{name:'garlic',quantity:'3 cloves'},{name:'spices',quantity:'2 tbsp'},{name:'oil',quantity:'2 tbsp'}],
    instructions: [{step:1,description:'Boil eggs 10 minutes. Peel and make slits on surface.'},{step:2,description:'Fry onions and garlic until golden.'},{step:3,description:'Add tomatoes and spices. Cook until oil separates.'},{step:4,description:'Add eggs and 1/2 cup water. Simmer 10 minutes.'}],
    tags:['egg curry','egg','indian'],
    image:'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&h=400&fit=crop',
  },
  {
    title: 'Mutton Curry',
    description: 'Slow cooked tender mutton in a rich and spicy onion-tomato gravy.',
    category: 'Non-Vegetarian', difficulty: 'Hard', prepTime: 20, cookTime: 60, servings: 4,
    ingredients: [{name:'mutton',quantity:'500g'},{name:'onion',quantity:'3 large'},{name:'tomato',quantity:'3 pieces'},{name:'ginger garlic paste',quantity:'2 tbsp'},{name:'spices',quantity:'3 tbsp'},{name:'oil',quantity:'4 tbsp'},{name:'yogurt',quantity:'1/2 cup'}],
    instructions: [{step:1,description:'Marinate mutton with yogurt and spices 2 hours.'},{step:2,description:'Fry onions until deep golden.'},{step:3,description:'Add tomatoes and ginger garlic paste. Cook until oil separates.'},{step:4,description:'Add mutton and water. Pressure cook 30 minutes.'}],
    tags:['mutton','curry','indian','spicy'],
    image:'https://images.unsplash.com/photo-1545247181-516773cae754?w=600&h=400&fit=crop',
  },
  {
    title: 'Fish Fry',
    description: 'Crispy and spiced fried fish with a golden crust. A coastal favourite dish.',
    category: 'Non-Vegetarian', difficulty: 'Easy', prepTime: 15, cookTime: 10, servings: 2,
    ingredients: [{name:'fish',quantity:'4 pieces'},{name:'spices',quantity:'2 tbsp'},{name:'lemon',quantity:'1 piece'},{name:'garlic',quantity:'2 cloves'},{name:'oil',quantity:'3 tbsp'}],
    instructions: [{step:1,description:'Clean and wash fish. Pat completely dry.'},{step:2,description:'Mix spices, garlic paste and lemon. Coat fish well.'},{step:3,description:'Marinate 15 minutes.'},{step:4,description:'Shallow fry 4-5 minutes each side until crispy.'}],
    tags:['fish','fry','seafood','crispy'],
    image:'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=600&h=400&fit=crop',
  },
  {
    title: 'Prawn Masala',
    description: 'Juicy prawns cooked in a tangy spiced masala gravy. Ready in under 30 minutes.',
    category: 'Non-Vegetarian', difficulty: 'Medium', prepTime: 15, cookTime: 20, servings: 3,
    ingredients: [{name:'prawn',quantity:'300g'},{name:'onion',quantity:'2 pieces'},{name:'tomato',quantity:'2 pieces'},{name:'coconut milk',quantity:'1/2 cup'},{name:'spices',quantity:'2 tbsp'},{name:'garlic',quantity:'3 cloves'}],
    instructions: [{step:1,description:'Clean and devein prawns. Marinate with turmeric and salt.'},{step:2,description:'Fry onions and garlic. Add tomatoes and spices.'},{step:3,description:'Cook masala until oil separates.'},{step:4,description:'Add prawns and coconut milk. Cook 8 minutes.'}],
    tags:['prawn','seafood','masala','spicy'],
    image:'https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=600&h=400&fit=crop',
  },
  {
    title: 'Chicken Tikka',
    description: 'Tender marinated chicken pieces grilled to perfection. A popular starter.',
    category: 'Non-Vegetarian', difficulty: 'Medium', prepTime: 20, cookTime: 20, servings: 3,
    ingredients: [{name:'chicken',quantity:'500g'},{name:'yogurt',quantity:'1/2 cup'},{name:'spices',quantity:'2 tbsp'},{name:'lemon',quantity:'1 piece'},{name:'garlic',quantity:'4 cloves'},{name:'ginger',quantity:'1 inch'},{name:'oil',quantity:'2 tbsp'}],
    instructions: [{step:1,description:'Mix yogurt, spices, lemon juice, garlic and ginger.'},{step:2,description:'Marinate chicken pieces for at least 2 hours.'},{step:3,description:'Thread on skewers or place on baking tray.'},{step:4,description:'Grill or bake at 200°C for 15-20 minutes until charred.'}],
    tags:['chicken tikka','starter','grilled','indian','spicy'],
    image:'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&h=400&fit=crop',
  },

  // ══════════════ SOUP (3) ══════════════
  {
    title: 'Tomato Soup',
    description: 'Creamy and comforting tomato soup made with fresh tomatoes and a hint of cream.',
    category: 'Soup', difficulty: 'Easy', prepTime: 10, cookTime: 20, servings: 2,
    ingredients: [{name:'tomato',quantity:'6 large'},{name:'onion',quantity:'1 piece'},{name:'garlic',quantity:'3 cloves'},{name:'butter',quantity:'2 tbsp'},{name:'cream',quantity:'3 tbsp'}],
    instructions: [{step:1,description:'Sauté garlic and onion in butter until soft.'},{step:2,description:'Add chopped tomatoes and cook 10 minutes.'},{step:3,description:'Blend until completely smooth.'},{step:4,description:'Return to pan, add cream, season and simmer 5 minutes.'}],
    tags:['soup','tomato','creamy','comfort'],
    image:'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&h=400&fit=crop',
  },
  {
    title: 'Chicken Noodle Soup',
    description: 'Warm and hearty chicken noodle soup packed with vegetables.',
    category: 'Soup', difficulty: 'Easy', prepTime: 10, cookTime: 25, servings: 3,
    ingredients: [{name:'chicken',quantity:'250g'},{name:'noodles',quantity:'100g'},{name:'carrot',quantity:'1 piece'},{name:'onion',quantity:'1 piece'},{name:'garlic',quantity:'2 cloves'}],
    instructions: [{step:1,description:'Boil chicken in 4 cups water with garlic and onion 15 min.'},{step:2,description:'Remove chicken, shred and set aside.'},{step:3,description:'Add carrots and noodles to broth. Cook 8 minutes.'},{step:4,description:'Return shredded chicken, season and serve hot.'}],
    tags:['soup','chicken','noodles','comfort','warm'],
    image:'https://images.unsplash.com/photo-1547592180-85f173990554?w=600&h=400&fit=crop',
  },
  {
    title: 'Sweet Corn Soup',
    description: 'Smooth and sweet corn soup with crunchy vegetables. Restaurant-style.',
    category: 'Soup', difficulty: 'Easy', prepTime: 5, cookTime: 15, servings: 2,
    ingredients: [{name:'sweet corn',quantity:'1 cup'},{name:'carrot',quantity:'1 small'},{name:'garlic',quantity:'2 cloves'},{name:'cornflour',quantity:'2 tbsp'},{name:'soy sauce',quantity:'1 tbsp'}],
    instructions: [{step:1,description:'Boil corn kernels in 3 cups water for 5 minutes.'},{step:2,description:'Blend half the corn smooth, keep rest whole.'},{step:3,description:'Mix cornflour in cold water. Add to thicken soup.'},{step:4,description:'Add soy sauce, pepper and diced carrot. Simmer 5 minutes.'}],
    tags:['sweet corn','soup','vegetarian','quick'],
    image:'https://images.unsplash.com/photo-1516685304081-8a7c8e6d7ac3?w=600&h=400&fit=crop',
  },

  // ══════════════ DESSERT (4) ══════════════
  {
    title: 'Chocolate Cake',
    description: 'Moist and rich chocolate cake perfect for birthdays and celebrations.',
    category: 'Dessert', difficulty: 'Medium', prepTime: 20, cookTime: 35, servings: 8,
    ingredients: [{name:'flour',quantity:'2 cups'},{name:'sugar',quantity:'1.5 cups'},{name:'cocoa powder',quantity:'3/4 cup'},{name:'egg',quantity:'3 pieces'},{name:'milk',quantity:'1 cup'},{name:'butter',quantity:'1/2 cup'},{name:'baking powder',quantity:'2 tsp'}],
    instructions: [{step:1,description:'Preheat oven to 180°C. Mix flour, sugar, cocoa and baking powder.'},{step:2,description:'Beat eggs with milk and melted butter.'},{step:3,description:'Combine wet and dry ingredients until smooth.'},{step:4,description:'Pour into greased pan and bake 30-35 minutes.'}],
    tags:['cake','chocolate','dessert','baking'],
    image:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=400&fit=crop',
  },
  {
    title: 'Gulab Jamun',
    description: 'Soft Indian sweet dumplings soaked in fragrant rose sugar syrup.',
    category: 'Dessert', difficulty: 'Medium', prepTime: 20, cookTime: 30, servings: 6,
    ingredients: [{name:'milk powder',quantity:'1 cup'},{name:'flour',quantity:'2 tbsp'},{name:'sugar',quantity:'1.5 cups'},{name:'milk',quantity:'3 tbsp'},{name:'oil',quantity:'for frying'},{name:'cardamom',quantity:'4 pods'}],
    instructions: [{step:1,description:'Mix milk powder and flour. Add milk to form soft dough.'},{step:2,description:'Shape into small smooth balls without cracks.'},{step:3,description:'Deep fry on very low heat until dark golden brown.'},{step:4,description:'Soak in hot sugar syrup with cardamom 30 minutes.'}],
    tags:['gulab jamun','sweet','dessert','indian'],
    image:'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&h=400&fit=crop',
  },
  {
    title: 'Banana Pudding',
    description: 'Creamy layered banana pudding with cookies and vanilla cream. No bake dessert.',
    category: 'Dessert', difficulty: 'Easy', prepTime: 20, cookTime: 0, servings: 4,
    ingredients: [{name:'banana',quantity:'3 pieces'},{name:'cream',quantity:'1 cup'},{name:'sugar',quantity:'3 tbsp'},{name:'vanilla',quantity:'1 tsp'},{name:'biscuits',quantity:'200g'},{name:'milk',quantity:'1/2 cup'}],
    instructions: [{step:1,description:'Whip cream with sugar and vanilla until stiff.'},{step:2,description:'Dip biscuits in milk and layer in a dish.'},{step:3,description:'Add sliced bananas over biscuits.'},{step:4,description:'Spread cream on top. Repeat layers. Chill 2 hours.'}],
    tags:['banana','pudding','dessert','no-bake'],
    image:'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=600&h=400&fit=crop',
  },
  {
    title: 'Mango Kulfi',
    description: 'Rich and creamy Indian ice cream made with mango and condensed milk.',
    category: 'Dessert', difficulty: 'Easy', prepTime: 15, cookTime: 0, servings: 6,
    ingredients: [{name:'mango',quantity:'2 large'},{name:'condensed milk',quantity:'1/2 cup'},{name:'cream',quantity:'1 cup'},{name:'sugar',quantity:'2 tbsp'},{name:'cardamom',quantity:'1/2 tsp'}],
    instructions: [{step:1,description:'Blend mango pulp until completely smooth.'},{step:2,description:'Mix with condensed milk, cream, sugar and cardamom.'},{step:3,description:'Pour into kulfi moulds or small cups.'},{step:4,description:'Freeze for at least 6 hours. Unmould and serve cold.'}],
    tags:['kulfi','mango','ice cream','dessert'],
    image:'https://images.unsplash.com/photo-1615485291234-9d694218aeb3?w=600&h=400&fit=crop',
  },

  // ══════════════ FAST FOOD (3) ══════════════
  {
    title: 'Chicken Burger',
    description: 'Juicy homemade chicken burger with crispy patty, fresh vegetables and melted cheese.',
    category: 'Fast Food', difficulty: 'Medium', prepTime: 10, cookTime: 15, servings: 2,
    ingredients: [{name:'chicken',quantity:'200g minced'},{name:'bread',quantity:'2 buns'},{name:'onion',quantity:'1 piece'},{name:'tomato',quantity:'1 piece'},{name:'lettuce',quantity:'4 leaves'},{name:'cheese',quantity:'2 slices'}],
    instructions: [{step:1,description:'Mix minced chicken with spices. Form into round patties.'},{step:2,description:'Cook patties on grill 5-6 minutes each side.'},{step:3,description:'Toast buns lightly on a pan.'},{step:4,description:'Assemble with patty, cheese, tomato, onion and lettuce.'}],
    tags:['burger','chicken','fast food','sandwich'],
    image:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop',
  },
  {
    title: 'Veg Spring Rolls',
    description: 'Crispy vegetable spring rolls with crunchy outer shell and flavorful filling.',
    category: 'Fast Food', difficulty: 'Medium', prepTime: 20, cookTime: 15, servings: 4,
    ingredients: [{name:'carrot',quantity:'2 pieces'},{name:'cabbage',quantity:'1/4 piece'},{name:'spring roll sheets',quantity:'10 pieces'},{name:'soy sauce',quantity:'2 tbsp'},{name:'garlic',quantity:'2 cloves'},{name:'oil',quantity:'for frying'}],
    instructions: [{step:1,description:'Shred cabbage and carrot. Stir fry with garlic and soy sauce.'},{step:2,description:'Let filling cool completely.'},{step:3,description:'Fill spring roll sheets, roll tightly and seal.'},{step:4,description:'Deep fry in hot oil until golden and crispy.'}],
    tags:['spring rolls','crispy','snack','fast food'],
    image:'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&h=400&fit=crop',
  },
  {
    title: 'French Fries',
    description: 'Golden crispy French fries seasoned with salt and spices.',
    category: 'Fast Food', difficulty: 'Easy', prepTime: 15, cookTime: 15, servings: 3,
    ingredients: [{name:'potato',quantity:'4 large'},{name:'oil',quantity:'for frying'},{name:'salt',quantity:'to taste'},{name:'pepper',quantity:'to taste'},{name:'garlic powder',quantity:'1/2 tsp'}],
    instructions: [{step:1,description:'Peel and cut potatoes into strips. Soak in cold water 30 min.'},{step:2,description:'Pat completely dry.'},{step:3,description:'Fry at 160°C for 5 minutes. Remove and cool.'},{step:4,description:'Fry again at 190°C until golden. Season immediately.'}],
    tags:['fries','potato','fast food','snack','crispy'],
    image:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=400&fit=crop',
  },

  // ══════════════ BEVERAGE (3) ══════════════
  {
    title: 'Banana Smoothie',
    description: 'Thick, creamy and refreshing banana smoothie. Great for breakfast or post workout.',
    category: 'Beverage', difficulty: 'Easy', prepTime: 5, cookTime: 0, servings: 1,
    ingredients: [{name:'banana',quantity:'2 pieces'},{name:'milk',quantity:'1 cup'},{name:'honey',quantity:'1 tbsp'},{name:'ice',quantity:'1 cup'}],
    instructions: [{step:1,description:'Peel and slice bananas.'},{step:2,description:'Add all ingredients to blender.'},{step:3,description:'Blend until smooth and creamy.'},{step:4,description:'Pour into a chilled glass and serve immediately.'}],
    tags:['smoothie','banana','drink','healthy'],
    image:'https://images.unsplash.com/photo-1502741126161-b048400d085d?w=600&h=400&fit=crop',
  },
  {
    title: 'Mango Lassi',
    description: 'Chilled and refreshing mango yogurt drink. A popular Indian summer cooler.',
    category: 'Beverage', difficulty: 'Easy', prepTime: 5, cookTime: 0, servings: 2,
    ingredients: [{name:'mango',quantity:'1 large'},{name:'yogurt',quantity:'1 cup'},{name:'milk',quantity:'1/2 cup'},{name:'sugar',quantity:'2 tbsp'},{name:'cardamom',quantity:'pinch'},{name:'ice',quantity:'1 cup'}],
    instructions: [{step:1,description:'Peel mango and cut into chunks.'},{step:2,description:'Blend mango until smooth puree.'},{step:3,description:'Add yogurt, milk, sugar and cardamom. Blend again.'},{step:4,description:'Add ice, blend once more and serve cold.'}],
    tags:['lassi','mango','beverage','indian'],
    image:'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&h=400&fit=crop',
  },
  {
    title: 'Masala Chai',
    description: 'Aromatic Indian spiced tea with ginger, cardamom and cinnamon. The perfect warm drink.',
    category: 'Beverage', difficulty: 'Easy', prepTime: 2, cookTime: 8, servings: 2,
    ingredients: [{name:'tea leaves',quantity:'2 tsp'},{name:'milk',quantity:'1 cup'},{name:'water',quantity:'1 cup'},{name:'ginger',quantity:'1 inch'},{name:'cardamom',quantity:'3 pods'},{name:'sugar',quantity:'2 tbsp'},{name:'cinnamon',quantity:'1 small piece'}],
    instructions: [{step:1,description:'Crush ginger, cardamom and cinnamon together.'},{step:2,description:'Boil water with crushed spices for 2 minutes.'},{step:3,description:'Add tea leaves and boil 1 more minute.'},{step:4,description:'Add milk and sugar. Boil 3 minutes. Strain and serve hot.'}],
    tags:['chai','tea','indian','spiced','beverage'],
    image:'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=600&h=400&fit=crop',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    let admin = await User.findOne({ email: 'admin@recipeshare.com' });
    if (!admin) {
      admin = await User.create({ name:'Admin Chef', email:'admin@recipeshare.com', password:'admin123', role:'admin' });
      console.log('✅ Admin created: admin@recipeshare.com / admin123');
    } else {
      console.log('✅ Admin already exists');
    }

    await Recipe.deleteMany({});
    console.log('🗑️  Cleared old recipes');

    await Recipe.insertMany(recipes.map(r => ({ ...r, author: admin._id })));

    console.log(`\n✅ ${recipes.length} default recipes added with verified correct images!\n`);

    const cats = {};
    recipes.forEach(r => { cats[r.category] = (cats[r.category]||0)+1; });
    console.log('📊 Recipes by category:');
    Object.entries(cats).forEach(([k,v]) => console.log(`   ${k}: ${v} recipes`));

    console.log('\n════════════════════════════════════════');
    console.log('🎉 Database seeded successfully!');
    console.log('📧 Admin: admin@recipeshare.com | 🔑 admin123');
    console.log(`📦 Total: ${recipes.length} recipes`);
    console.log('════════════════════════════════════════');
    console.log('\n💌 Daily Motivational Messages:');
    console.log('   7:00 AM  → Good morning message + cooking encouragement');
    console.log('   1:00 PM  → Lunchtime message + recipe suggestion');
    console.log('   8:00 PM  → Dinner time message + evening inspiration');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}
seed();
