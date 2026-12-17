# Apna Khijarpur – अपना खिजरपुर

A responsive village portal for Khijarpur, Jhalawar, Rajasthan.

## Setup

1. Install Node.js 20 or newer and MongoDB.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI`, `JWT_SECRET`, and `ADMIN_PASSWORD`.
4. Run `npm install`.
5. Run `npm run dev`.

The client runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Render and Vercel deployment

The repository includes `render.yaml` and `vercel.json`.

1. Push this repository to GitHub.
2. In Render, create a Blueprint from the GitHub repository. Set `MONGODB_URI`
   and `ADMIN_PASSWORD`. Set `CLIENT_URL` to the final Vercel URL.
3. In Vercel, import the same GitHub repository. Set the project root to
   `apna-khijarpur/client`. Set `VITE_API_URL` to the Render API URL ending in
   `/api`.
4. Update `CLIENT_URL` in Render to the Vercel URL and redeploy the API.

Render's free filesystem is ephemeral. Uploaded photographs should eventually
be moved to persistent object storage; they are not durable on a free Render
instance.

## Safety and data policy

The portal does not contain seeded school contacts, teacher names, shop details,
or pesticide recommendations. Administrators must enter verified information
through the admin dashboard. Crop diagnosis from photographs is not definitive.
