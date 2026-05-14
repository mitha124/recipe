# 🍽️ RecipeShare — Online Recipe Sharing Website

Final Year Project — React.js + Node.js + MongoDB

---

## Features

| Feature | Description |
|---|---|
| 🏠 Home Page | Categories, popular recipes, quick search |
| 🔍 Ingredient Search | Enter ingredients → see matching recipes (MAIN FEATURE) |
| 📖 Recipe Details | Full recipe with ingredients, steps, time |
| ➕ Add Recipe | Share your own recipe |
| ✏️ Edit/Delete | Manage your recipes |
| ❤️ Like & Save | Like and bookmark recipes |
| 🔐 Auth | Register, login, JWT |

---

## How to Run

### Step 1 — MongoDB Setup
1. Go to https://cloud.mongodb.com → Create free account
2. Create cluster → Get connection string
3. Go to Network Access → Allow from anywhere (0.0.0.0/0)

### Step 2 — Create backend/.env
```
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster0.xxx.mongodb.net/recipe_search?retryWrites=true&w=majority
JWT_SECRET=mysecretkey123456789abcdef
JWT_EXPIRE=30d
NODE_ENV=development
```

### Step 3 — Run Backend (Terminal 1)
```bash
cd backend
npm install
npm run dev
```
✅ You should see: MongoDB Connected + Server running on port 5000

### Step 4 — Seed Sample Recipes (Terminal 1, one time only)
```bash
cd backend
npm run seed
```
This adds 15 sample recipes to your database!

### Step 5 — Run Frontend (Terminal 2)
```bash
cd frontend
npm install
npm start
```
✅ Opens at http://localhost:3000

---

## Demo Login
- Email: admin@recipeshare.com
- Password: admin123

---

## How Ingredient Search Works

1. User enters ingredients like: egg, bread, butter
2. System searches ALL recipes in MongoDB
3. Each recipe gets a MATCH SCORE based on how many ingredients match
4. Results shown sorted by best match (100% match first)
5. Shows which ingredients are matched and which are missing

Example:
- User enters: egg, bread
- Egg Sandwich → 100% match ✅
- French Toast → 100% match ✅
- Bread Omelette → 100% match ✅
- Chicken Biryani → 0% match (not shown)

---

## API Endpoints

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

GET  /api/recipes              - All recipes (with filters)
GET  /api/recipes/popular      - Popular recipes
POST /api/recipes/search-by-ingredients  - MAIN FEATURE
GET  /api/recipes/:id          - Single recipe
POST /api/recipes              - Create recipe (auth)
PUT  /api/recipes/:id          - Update recipe (auth)
DELETE /api/recipes/:id        - Delete recipe (auth)
POST /api/recipes/:id/like     - Like recipe (auth)
POST /api/recipes/:id/save     - Save recipe (auth)
```

---

## Tech Stack
- **Frontend**: React 18, React Router v6, Axios, React Hot Toast, React Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose
- **Auth**: JWT + bcrypt
- **Fonts**: Playfair Display + Nunito (Google Fonts)
