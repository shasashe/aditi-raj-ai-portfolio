# Deploying to Vercel

The site has not been deployed yet. `aditiraj.vercel.app` (and `aditi-raj`) already serve other sites;
`aditi-raj-ai.vercel.app` returned "not found" on 30 December 2026, so it was likely free.

## 1. Create the GitHub repository
Sign in as `shasashe`, open https://github.com/new, name it `aditi-raj-ai-portfolio`, and create it
empty (no README, licence or .gitignore).

## 2. Upload the project
```bash
cd ~/aditi-raj-ai-portfolio
git init -b main
git add .
git status          # check the file list before committing
git commit -m "Initial portfolio"
git remote add origin https://github.com/shasashe/aditi-raj-ai-portfolio.git
git push -u origin main
```

## 3. Connect GitHub to Vercel
Sign in at https://vercel.com with GitHub and allow access to this repository.

## 4. Import
Add New → Project → Import `aditi-raj-ai-portfolio`. Set **Project Name** to `aditi-raj-ai`.

## 5. Deploy
Keep the detected Next.js defaults. No environment variables are required. Press **Deploy**.

## 6. Domain
Project → Settings → Domains. Confirm or add `aditi-raj-ai.vercel.app`.
If you use a different domain, add the variable `NEXT_PUBLIC_SITE_URL=https://your-domain`
and redeploy, so canonical links and social previews point to it.

## 7. Test the live site
- [ ] Opens in a private window without signing in
- [ ] Home page and all five `/work/...` pages load
- [ ] Menu works on a phone
- [ ] Email, GitHub and LinkedIn links open the right accounts
- [ ] `/sitemap.xml`, `/robots.txt` and `/opengraph-image` load with the live domain
- [ ] No errors in the browser console
- [ ] Reduced-motion setting on: no curtain, static hero

## 8. Updating
Edit, run `npm run build`, commit and push to `main`. Vercel redeploys automatically.
Other branches get preview URLs.

## Before publishing, confirm
- [ ] Your METI/Estoma agreement allows the description of that work
- [ ] LangGraph belongs in the ESG stack (it is not on the CV)
- [ ] The "Key takeaway" and About paragraphs sound like you
- [ ] The IEEE Xplore entry is live; add its link to `content.json` if so
