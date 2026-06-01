# SAEMS Online Deployment Guide (Free Hosting)

To show this project to your instructor/doctor on their phone or laptop, you can deploy the frontend on **Vercel** and the backend on **Render** for free!

Follow these simple steps:

---

## 🛠️ Step 1: Upload the Project to GitHub
Vercel and Render deploy your code automatically when you link your GitHub repository.
1. Open GitHub (github.com) and create a **new private or public repository** named `saems-project`.
2. Open terminal/command prompt in your project root (`C:\Users\DELL 5500\OneDrive\Desktop\saif`) and initialize git:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPOSITORY_URL
   git push -u origin main
   ```

---

## 🌐 Step 2: Deploy the Backend on Render
Render allows you to host Node.js servers for free.
1. Go to **[render.com](https://render.com)** and sign up using your GitHub account.
2. Click **New +** and select **Web Service**.
3. Link your GitHub account and select your `saems-project` repository.
4. Configure the Web Service settings:
   - **Name:** `saems-backend`
   - **Root Directory:** `saems-backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Select **Free**
5. Under **Environment Variables**, add the following keys:
   - `PORT` = `10000`
   - `JWT_SECRET` = `any_secret_key_string`
6. Click **Create Web Service**. Render will build and start your server. Copy your backend URL once it is ready (e.g., `https://saems-backend.onrender.com`).

---

## 🖥️ Step 3: Configure Frontend to Connect to Render
Instead of hardcoding your backend URL, we've updated the API helper to dynamically load your Render backend URL from an environment variable (`VITE_API_BASE_URL`). This means you don't need to change any source files manually!

To configure the API URL:
1. Open your Vercel Dashboard for your project.
2. Go to **Settings** -> **Environment Variables**.
3. Add a new environment variable:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://YOUR_BACKEND_NAME.onrender.com/api` (replace with your Render backend URL)
4. Click **Save**.

---

## 🚀 Step 4: Deploy the Frontend on Vercel
We have added a root-level `vercel.json` and `package.json` to the project. This means Vercel will automatically build the `saems-frontend` project and serve it, even if you keep the default root directory setting.

1. Go to **[vercel.com](https://vercel.com)** and sign up using your GitHub account.
2. Click **Add New...** -> **Project**.
3. Select your repository.
4. Under the configuration options, you can leave everything as default (or explicitly configure the **Environment Variables** tab with `VITE_API_BASE_URL` before deploying).
5. Click **Deploy**. Vercel will build your React application in less than a minute and give you a public URL (e.g., `https://saems-frontend.vercel.app`).

---

## ⚠️ Important Note About SQLite Database Online
Because Render's free tier server restarts occasionally, the local `database.sqlite` file will be reset back to its default state (meaning newly registered employees or attendance entries will be cleared, leaving only the default `admin@saems.com` account).
* **This is perfectly fine for your presentation or viva.** You can register your face during the meeting and show the Clock In/Out flow live!
* If you want a **permanently persistent database**, you can easily register a free cloud database on **Clever Cloud** or **Aiven (MySQL)** and update the environment variables in Render to connect to it instead of the local SQLite file.
