# Wardrobe Log (MERN)

A daily outfit tracker: log what you wear, browse the last 7 days, and see which
clothes haven't been worn in a week. MongoDB + Express + React + Node.

Once it's running, you open **one URL in Chrome**: `http://localhost:5000`.

---

## 1. Install Node.js (skip if you already have it)

Download and install from https://nodejs.org (the LTS version). This gives you
`node` and `npm` in your terminal.

## 2. Get a MongoDB database (free, no install — recommended)

The easiest option is a free MongoDB Atlas cluster instead of installing MongoDB
on your computer:

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a free "M0" cluster (takes ~2 minutes).
3. Under **Database Access**, create a database user with a username/password.
4. Under **Network Access**, click "Allow access from anywhere" (0.0.0.0/0) —
   fine for personal use.
5. Click **Connect > Drivers**, copy the connection string. It looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/wardrobe`
   (replace `<username>`/`<password>` with what you created, keep `/wardrobe` at the end)

*(Already have MongoDB installed locally? Use `mongodb://127.0.0.1:27017/wardrobe`
instead and skip Atlas entirely.)*

## 3. Configure the server

In the `server` folder, copy `.env.example` to `.env`:

```bash
cd server
cp .env.example .env
```

Open `.env` and paste your connection string into `MONGODB_URI`.

## 4. Install and build

From the project root:

```bash
cd server
npm install

cd ../client
npm install
npm run build
```

## 5. Start it

```bash
cd ../server
npm start
```

You'll see:

```
Wardrobe Log is running: open http://localhost:5000 in Chrome
```

Open that link in Chrome. That's it — one server, one URL, your data saved in
MongoDB so it's there next time you open it.

---

## Everyday use after the first setup

You don't need to repeat all the steps above every time. Just:

```bash
cd server
npm start
```

then open `http://localhost:5000` in Chrome.

## Making changes to the app later

If you (or Claude) edit files in `client/src`, rebuild before they show up:

```bash
cd client
npm run build
```

then restart the server. For active development with instant reload instead,
run `npm run dev` in `client` (in a second terminal, with the server also
running) and open the Vite URL it prints instead — it proxies API calls to
the server automatically.

## Putting it on the internet with a real public URL

Running it on your own machine is enough to "open it in Chrome," but the URL
only works on that machine. If you want a link that works from any device:

- Push this folder to a GitHub repo.
- Deploy `server` to a free host like **Render** (Node web service) — set the
  `MONGODB_URI` environment variable there to your Atlas connection string.
- Render will build the client too if you set the build command to
  `npm install && npm run build` run from `client`, then have the server serve
  it (already wired up in `server.js`), or deploy `client` separately to
  **Vercel/Netlify** and point it at the Render backend URL.

Happy to walk through whichever hosting option you pick when you're ready.
