# NYC Building Health Check

A free tool for NYC renters to check the health of any building before signing a lease.

**Live Demo:** [Coming soon after you deploy!]

## What it checks

- ✅ HPD Housing Violations (Class A, B, C)
- ✅ Heat & Hot Water complaints
- ✅ Pest & Rodent issues
- ✅ Lead Paint violations
- ✅ Fire Safety issues
- ✅ Landlord information
- ✅ DOB violations
- ✅ 311 complaints

## How to Deploy (5 minutes)

### Step 1: Create a GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **+** button in the top right → **New repository**
3. Name it `nyc-building-health`
4. Make it **Public**
5. Click **Create repository**
6. Keep this page open - you'll need the commands shown

### Step 2: Upload the Code

In VS Code:
1. Open the folder containing this code
2. Open the Terminal (View → Terminal)
3. Run these commands (replace YOUR_USERNAME with your GitHub username):

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nyc-building-health.git
git push -u origin main
```

### Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New Project**
3. Find `nyc-building-health` in the list and click **Import**
4. Click **Deploy** (don't change any settings)
5. Wait 1-2 minutes for it to build
6. Click the link to see your live site!

## How it works

The app calls NYC Open Data APIs directly to fetch:
- Building info from PLUTO
- Violations from HPD
- Complaints from HPD
- Registration info (landlord)
- DOB violations and complaints
- 311 service requests

No database needed - all data is fetched in real-time from official city sources.

## Tech Stack

- Next.js 14 (React framework)
- Tailwind CSS (styling)
- NYC Open Data APIs (data source)
- Vercel (hosting)

## License

MIT - Free to use and modify
