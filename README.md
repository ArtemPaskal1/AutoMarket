# AutoMarket

AutoMarket is a full-stack car marketplace built as a portfolio project. Buyers can search for cars, save listings and message sellers. Private sellers and dealerships can publish and manage their listings.

## Features

- Browse, filter and sort listings by criteria such as make, model, price and year.
- View vehicle details, a photo gallery and the seller’s contact information when available.
- Create, edit or delete listings, and mark them as sold or active.
- Save favorites as a guest or sync them with an account.
- Message a seller from a listing and see unread messages in the header.
- Register as a private seller or a business, edit your profile and change your password. Password reset by email is available when SMTP is configured.

## Tech Stack

| Area             | Tools                                    |
| ---------------- | ---------------------------------------- |
| Frontend         | React, React Router, Vite, SCSS          |
| Backend          | Node.js, Express, JWT, HTTP-only cookies |
| Database         | MongoDB Atlas, Mongoose                  |
| Images and email | Cloudinary, Nodemailer                   |

## Project Structure

```text
frontend/   React app, styles and public assets
server/     Express API, MongoDB models and service integrations
```

## Getting Started

Use Node.js 24 and npm. Run the commands below from the repository root.

### Install dependencies

```bash
npm --prefix frontend ci
npm --prefix server ci
```

### Configure the server

Create `server/.env` using `server/.env.example` as a template.

| Variables                                                              | What to set                                                                                                                              |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                                                                 | `5000` for local development. The Vite proxy forwards API requests to this port.                                                         |
| `CLIENT_ORIGIN`                                                        | The address you open in the browser. Use `http://localhost:5173` with Vite or `http://localhost:5000` when Express serves the built app. |
| `MONGODB_URI`                                                          | Your MongoDB Atlas connection string.                                                                                                    |
| `JWT_SECRET`                                                           | A random secret of at least 32 characters.                                                                                               |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Your Cloudinary credentials for listing photo uploads.                                                                                   |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`    | Required for email-based password reset. Leave these blank if you’re testing other features.                                             |

Keep `server/.env` out of Git.

### Run in development

Set `CLIENT_ORIGIN=http://localhost:5173` in `server/.env`. Start the API and frontend in two terminals:

```bash
# Terminal 1
npm --prefix server run dev
```

```bash
# Terminal 2
npm --prefix frontend run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite forwards `/api` requests to Express on port `5000`.

### Run the production build locally

Stop the development processes, set `CLIENT_ORIGIN=http://localhost:5000` in `server/.env`, then run:

```bash
npm --prefix frontend run build
npm --prefix server start
```

Open [http://localhost:5000](http://localhost:5000). Express serves both `frontend/dist` and the API. Check [http://localhost:5000/api/health](http://localhost:5000/api/health) to see the database connection status.

## Author

Artem Paskal

- [GitHub](https://github.com/ArtemPaskal1)
- [LinkedIn](https://www.linkedin.com/in/artem-paskal-a60b86335/)

**Live Demo:** [Open AutoMarket](https://automarket-2et9.onrender.com)
