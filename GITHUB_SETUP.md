# GitHub Setup Instructions

Follow these steps to push your construction portal to GitHub:

## 1. Create a New GitHub Repository

1. Go to [GitHub](https://github.com) and log in
2. Click the "+" icon in the top right and select "New repository"
3. Name your repository (e.g., `wuensdorf-construction-portal`)
4. Choose "Private" or "Public" based on your needs
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## 2. Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push your code to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` with your actual GitHub username and repository name.

## Alternative: Using SSH

If you prefer SSH:

```bash
git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

## 3. Deployment Options

### Option A: Deploy to Netlify

1. Go to [Netlify](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Add environment variables in Netlify dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click "Deploy site"

### Option B: Deploy to Vercel

1. Go to [Vercel](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Framework: Vite
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click "Deploy"

### Option C: Deploy to GitHub Pages

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Add to package.json scripts:
```json
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```

3. Update vite.config.ts (add base):
```typescript
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
})
```

4. Deploy:
```bash
npm run deploy
```

5. Enable GitHub Pages in repository settings → Pages → Source: gh-pages branch

## 4. Environment Variables

Remember to add these environment variables in your deployment platform:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 5. Domain Setup (Optional)

### Custom Domain
If you want to use a custom domain:
- For Netlify: Go to Domain settings → Add custom domain
- For Vercel: Go to Settings → Domains → Add
- Update DNS records as instructed by the platform

## Quick Commands Reference

```bash
# Check git status
git status

# View commit history
git log --oneline

# Create a new branch
git checkout -b feature-name

# Push changes
git add .
git commit -m "Description of changes"
git push

# Pull latest changes
git pull origin main
```

## Troubleshooting

### Error: remote origin already exists
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

### Error: failed to push
```bash
git pull origin main --rebase
git push origin main
```

## Security Notes

- ✅ `.env` file is already in `.gitignore` - your secrets are safe
- ✅ Only add environment variables through your deployment platform's dashboard
- ✅ Never commit the `.env` file to version control
- ✅ Use different Supabase projects for development and production

## Next Steps

After deployment:
1. Test the deployed application
2. Set up admin users in Supabase
3. Upload construction photos through the admin panel
4. Share the URL with buyers

---

Your project is ready to be pushed to GitHub! 🚀
