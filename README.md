# Smart Shopping Assistant

Smart Shopping Assistant is a production-style full-stack shopping platform that helps users compare prices, discover deals, track wishlists, simulate product scanning, and get personalized shopping recommendations.

## Tech Stack

- Frontend: React.js, Vite, Tailwind CSS, Framer Motion
- Backend: Node.js, Express.js, MongoDB, JWT, bcrypt, Google OAuth
- Scraping and Scanning: Python, BeautifulSoup, Selenium-ready structure, OpenCV-ready scanner module

## Folder Structure

```text
majorproject/
  client/
  server/
  scraper/
  README.md
  DEPLOYMENT.md
  .env.example
```

## Features

- Responsive signup, login, and forgot password flow
- JWT authentication and Google login support
- Personalized dashboard with recommendations and search history
- Product comparison cards across Amazon, Flipkart, and Nykaa
- Wishlist with price-drop alert toggles
- Product details page with marketplace comparisons
- Barcode or image-label scanner flow
- Voice search in the dashboard
- Shopping helper chatbot endpoint
- Dark mode, skeleton states, reusable components, and mobile support

## Backend API Highlights

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/google`
- `POST /api/auth/forgot-password`
- `GET /api/dashboard`
- `GET /api/products/search?q=iphone`
- `GET /api/products/:slug`
- `POST /api/products/scan`
- `GET /api/wishlist`
- `POST /api/wishlist`
- `PATCH /api/wishlist/:slug/toggle-alert`
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `POST /api/chatbot`

## Local Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
npm run seed
npm run dev
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

### 3. Python Scraper Service

```bash
cd scraper
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python api/app.py
```

## Important Notes

- The backend currently includes seeded demo comparison data so the app works immediately.
- The Python scraper service is structured to be upgraded into live marketplace scraping with Selenium and BeautifulSoup selectors per site.
- The forgot-password email flow is scaffolded and ready to connect to a real SMTP provider.
- The scanner supports manual barcode input now and includes an OpenCV-ready file-based barcode module.

## Resume Value

This project demonstrates:

- Full-stack architecture and API design
- Secure authentication and role-friendly backend structure
- MongoDB data modeling
- Responsive UI engineering with modern React
- Python service integration
- Product recommendation and deal-tracking logic
- Deployment planning for multi-service applications
