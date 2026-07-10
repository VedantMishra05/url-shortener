# Simple URL Shortener

A production-quality URL shortener built with Node.js, Express.js, MongoDB, Mongoose, dotenv, nanoid, cors, and morgan.

## Features

- Shorten long URLs into compact codes
- Redirect short codes to the original URL
- Prevent duplicate URLs by reusing the existing short code
- Track click counts in MongoDB
- Analytics endpoint for inspecting stored URLs
- Responsive vanilla JavaScript frontend for quick demos

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file from `.env.example` and configure:

```env
MONGO_URI=mongodb://127.0.0.1:27017/url-shortener
PORT=5000
BASE_URL=http://localhost:5000
```

## Running the Project

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Open the app at `http://localhost:5000`.

## API Examples

### Shorten URL

`POST /api/url/shorten`

Request body:

```json
{
  "url": "https://www.google.com/search?q=nodejs"
}
```

Example response:

```json
{
  "success": true,
  "shortCode": "Ab12Cd",
  "shortUrl": "http://localhost:5000/Ab12Cd",
  "originalUrl": "https://www.google.com/search?q=nodejs"
}
```

### Redirect

`GET /:shortCode`

If the code exists, the server responds with a `302` redirect to the original URL.

If the code does not exist:

```json
{
  "success": false,
  "message": "URL not found"
}
```

### Analytics

`GET /api/url/:shortCode`

Example response:

```json
{
  "success": true,
  "originalUrl": "https://www.google.com/search?q=nodejs",
  "shortCode": "Ab12Cd",
  "clicks": 10,
  "createdAt": "2026-07-10T00:00:00.000Z"
}
```

## Folder Structure

```text
url-shortener/
├── config/
│   └── db.js
├── controllers/
│   └── urlController.js
├── models/
│   └── Url.js
├── public/
│   ├── index.html
│   ├── script.js
│   └── styles.css
├── routes/
│   └── urlRoutes.js
├── utils/
│   └── generateCode.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```
