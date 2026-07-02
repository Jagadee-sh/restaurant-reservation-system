# Deployment Guide for Restaurant Reservation System

This guide will help you deploy the Restaurant Reservation Management System to production using free hosting services.

## Prerequisites
- GitHub account (already connected)
- MongoDB Atlas account (free tier)
- Render account (free tier)
- Vercel account (free tier)

## Step 1: Set up MongoDB Atlas

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas/register
   - Sign up for a free account

2. **Create a New Cluster**
   - Click "Build a Database"
   - Select "Free" tier (M0)
   - Choose a cloud provider and region closest to you
   - Cluster name: `restaurant-reservation`
   - Click "Create"

3. **Configure Database Access**
   - Click "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Username: `restaurant-admin`
   - Password: Generate a strong password (save this!)
   - Database User Privileges: Read and write to any database
   - Click "Add User"

4. **Configure Network Access**
   - Click "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Click "Connect" on your cluster
   - Select "Connect your application"
   - Driver: Node.js
   - Version: 4.1 or later
   - Copy the connection string (it looks like: `mongodb+srv://restaurant-admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`)
   - Replace `<password>` with your actual password

## Step 2: Deploy Backend to Render

1. **Create Render Account**
   - Go to https://render.com/register
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository: `Jagadee-sh/restaurant-reservation-system`
   - Select the repository
   - Configure:
     - Name: `restaurant-reservation-backend`
     - Region: Choose closest to you
     - Branch: `master`
     - Root Directory: `backend`
     - Runtime: Node
     - Build Command: `npm install`
     - Start Command: `node server.js`

3. **Add Environment Variables**
   - Scroll to "Environment Variables"
   - Add the following:
     - `PORT`: `5000`
     - `MONGODB_URI`: Your MongoDB connection string from Step 1
     - `JWT_SECRET`: Generate a random secret key (use: https://www.uuidgenerator.net/)
     - `NODE_ENV`: `production`

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete (2-3 minutes)
   - Copy the backend URL (e.g., `https://restaurant-reservation-backend.onrender.com`)

## Step 3: Deploy Frontend to Vercel

1. **Create Vercel Account**
   - Go to https://vercel.com/signup
   - Sign up with GitHub

2. **Import Project**
   - Click "Add New Project"
   - Select your repository: `Jagadee-sh/restaurant-reservation-system`
   - Configure:
     - Framework Preset: Create React App
     - Root Directory: `frontend`
     - Build Command: `npm run build`
     - Output Directory: `build`

3. **Add Environment Variables**
   - Click "Environment Variables"
   - Add:
     - `REACT_APP_API_URL`: Your backend URL from Step 2 + `/api`
       - Example: `https://restaurant-reservation-backend.onrender.com/api`

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete (1-2 minutes)
   - Copy the frontend URL (e.g., `https://restaurant-reservation-system.vercel.app`)

## Step 4: Seed the Database

After backend deployment, you need to seed the database with initial data:

1. **Access Render Shell**
   - Go to your Render dashboard
   - Click on your backend service
   - Click "Shell" in the top right

2. **Run Seed Script**
   - In the shell, run:
   ```bash
   node seed.js
   ```

3. **Verify**
   - You should see output indicating tables and users were created
   - Exit the shell

## Step 5: Test the Application

1. **Access the Frontend**
   - Open your Vercel frontend URL
   - You should see the login page

2. **Test Admin Account**
   - Email: `admin@restaurant.com`
   - Password: `admin123`
   - Try creating tables and viewing reservations

3. **Test Customer Account**
   - Email: `customer@restaurant.com`
   - Password: `customer123`
   - Try creating reservations

## Environment Variables Summary

### Backend (Render)
- `PORT`: 5000
- `MONGODB_URI`: Your MongoDB Atlas connection string
- `JWT_SECRET`: Random secret key
- `NODE_ENV`: production

### Frontend (Vercel)
- `REACT_APP_API_URL`: Your Render backend URL + `/api`

## Troubleshooting

### Backend Deployment Issues
- Check Render logs for errors
- Ensure MongoDB connection string is correct
- Verify environment variables are set correctly

### Frontend Deployment Issues
- Check Vercel deployment logs
- Ensure `REACT_APP_API_URL` is correct
- Verify backend is accessible

### Database Connection Issues
- Ensure MongoDB Atlas IP whitelist includes 0.0.0.0/0
- Verify database user credentials
- Check cluster status in MongoDB Atlas

## Default Credentials

**Admin User:**
- Email: admin@restaurant.com
- Password: admin123

**Customer User:**
- Email: customer@restaurant.com
- Password: customer123

## Next Steps After Deployment

1. Update the README.md with actual deployment URLs
2. Test all functionality end-to-end
3. Monitor Render and Vercel logs for any issues
4. Set up error monitoring if needed

## Cost

All services used in this deployment guide are free:
- MongoDB Atlas: Free tier (512 MB storage)
- Render: Free tier (512 MB RAM, 0.1 CPU)
- Vercel: Free tier (unlimited deployments)

No credit card required for basic usage.
