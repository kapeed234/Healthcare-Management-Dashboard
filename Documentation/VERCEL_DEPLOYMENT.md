# Deploying to Vercel: Step-by-Step Guide

The project is pre-configured for **Vercel** with:
- [`vercel.json`](../vercel.json): Orchestrates Vite frontend builds and routes `/api/*` to the Python serverless function.
- [`api/index.py`](../api/index.py): Serverless ASGI entry point connecting directly to FastAPI.
- [`requirements.txt`](../requirements.txt): Python dependencies for Vercel's serverless environment.
- Read-only `/tmp` database & screenshot storage for zero-config serverless operation.

---

## Method 1: Deploy with Vercel CLI (Recommended)

Since Vercel CLI is already installed on your system, open PowerShell or Terminal in the project root and run:

### Step 1: Log in to Vercel
```powershell
vercel login
```
*(Select your preferred login method: GitHub, GitLab, Bitbucket, or Email. A browser tab will open to authenticate.)*

### Step 2: Deploy
```powershell
vercel
```
When prompted by the CLI, use the default settings:
- **Set up and deploy?** [Y]
- **Which scope do you want to deploy to?** [Your account]
- **Link to existing project?** [N]
- **What’s your project’s name?** `healthcare-management-dashboard`
- **In which directory is your code located?** `./`
- **Want to modify these settings?** [N] *(The pre-configured `vercel.json` automatically provides the build and output settings)*

### Step 3: Production Deployment
To deploy to your production domain:
```powershell
vercel --prod
```

Your live dashboard will be accessible at: `https://healthcare-management-dashboard.vercel.app`

---

## Method 2: Deploy via GitHub (1-Click Automated CI/CD)

### Step 1: Push project to GitHub
1. Create a new repository on [GitHub](https://github.com/new) (e.g., `Healthcare-Management-Dashboard`).
2. Run these commands in your project terminal:
```powershell
git remote add origin https://github.com/YOUR_USERNAME/Healthcare-Management-Dashboard.git
git branch -M main
git push -u origin main
```

### Step 2: Import into Vercel
1. Go to [vercel.com/new](https://vercel.com/new).
2. Connect your GitHub account and select the **Healthcare-Management-Dashboard** repository.
3. Keep default settings (Vercel will detect `vercel.json`).
4. Click **Deploy**!

---

## Optional: Configuring Cloud MySQL on Vercel

By default, the serverless function runs out of the box with the built-in SQLite engine seeded from the dataset. 

If you want to connect to a cloud MySQL database (such as PlanetScale, Railway, Supabase, or AWS RDS):
1. In the Vercel Dashboard, navigate to **Project Settings > Environment Variables**.
2. Add:
   - `DATABASE_URL`: `mysql+pymysql://USER:PASSWORD@HOST:PORT/DB_NAME`
   - or separate variables: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`, `DB_NAME`.
3. Redeploy to activate the cloud database connection!
