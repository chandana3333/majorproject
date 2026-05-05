# Deployment Guide

## Architecture

- `client`: Deploy on Vercel or Netlify.
- `server`: Deploy on Render, Railway, or VPS.
- `scraper`: Deploy as a separate Python service because scraping dependencies and browser drivers differ from the Node API.
- `mongodb`: Use MongoDB Atlas for production.

## Recommended Production Setup

1. Deploy MongoDB Atlas and create a database named `smart-shopping-assistant`.
2. Deploy the backend with environment variables from `server/.env.example`.
3. Deploy the scraper service with environment variables from `scraper/.env.example`.
4. Set `SCRAPER_SERVICE_URL` in the backend to the deployed scraper URL.
5. Deploy the frontend with `VITE_API_URL` pointing to the backend base URL.
6. Add your deployed frontend URL to the backend `CLIENT_URL` allowlist.

## Build Commands

- Frontend:
  - Install: `npm install`
  - Build: `npm run build`
- Backend:
  - Install: `npm install`
  - Start: `npm start`
- Scraper:
  - Install: `pip install -r requirements.txt`
  - Start: `python api/app.py`

## Production Notes

- Use MongoDB Atlas IP rules and strong credentials.
- Rotate JWT secrets and SMTP credentials regularly.
- Place the scraper behind rate limits and logging because scraping targets can change markup or block aggressive traffic.
- For Google Login, update the OAuth redirect/authorized origins inside Google Cloud Console.
