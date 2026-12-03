# GitHub Pages Deployment Instructions

Since Git is not installed on this machine, follow these steps:

## 1. Install Git for Windows
- Download from: https://git-scm.com/download/win
- Run the installer with default settings
- **Important**: Restart your terminal/PowerShell after installation

## 2. Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `movement-tracker`
3. Set to **Public** (required for free GitHub Pages)
4. Don't initialize with README
5. Click "Create repository"

## 3. Push Code (run these commands in PowerShell after Git install)
```powershell
cd C:\Users\Esteban\.claude\projects\practicep
git init
git add www
git commit -m "Initial commit: Movement Tracker PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/movement-tracker.git
git push -u origin main
```
*Replace `YOUR_USERNAME` with your actual GitHub username*

## 4. Enable GitHub Pages
1. Go to your repo on GitHub: `https://github.com/YOUR_USERNAME/movement-tracker`
2. Settings → Pages (left sidebar)
3. Source: "Deploy from a branch"
4. Branch: `main` → `/www` (or `/docs` if you rename)
5. Save

## 5. Access Your App
- URL will be: `https://YOUR_USERNAME.github.io/movement-tracker/`
- May take 1-5 minutes to deploy initially

---

## Alternative: Netlify Drag & Drop (No Git Required)
If you prefer not to install Git:
1. Go to https://app.netlify.com/drop
2. Drag the `C:\Users\Esteban\.claude\projects\practicep\www` folder onto the page
3. Instant live URL provided