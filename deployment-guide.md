# Deployment Guide - Smart Learning Platform

## 🚀 Deployment Options

### 1. **Local Development Server** (Quick Start)
```bash
# Install dependencies
npm install

# Start development server
npm start

# Access at http://localhost:3000
```

### 2. **Production Server Deployment**

#### Option A: Traditional VPS/Server
- **Recommended**: DigitalOcean, Linode, AWS EC2, Google Cloud
- **Minimum Requirements**: 1GB RAM, 1 CPU core, 10GB storage
- **Cost**: $5-10/month

#### Option B: Cloud Platforms
- **Heroku**: Easy deployment with git integration
- **Railway**: Modern platform with automatic deployments
- **Render**: Free tier available for small projects
- **Vercel**: Great for frontend, can handle Node.js

#### Option C: Self-Hosted (Rural Schools)
- **Raspberry Pi**: Low-cost solution for local deployment
- **Local Server**: Windows/Linux machine in school
- **Cost**: $50-200 one-time investment

## 📋 Pre-Deployment Checklist

### 1. **Environment Configuration**
```bash
# Create production environment file
cp config.example.js config.js

# Update production settings
NODE_ENV=production
PORT=3000
JWT_SECRET=your_secure_secret_key_here
```

### 2. **Database Setup**
- SQLite database will be created automatically
- For production, consider PostgreSQL or MySQL for better performance

### 3. **Security Updates**
- Change default JWT secret
- Update CORS settings for your domain
- Enable HTTPS in production

## 🌐 Deployment Methods

### Method 1: Heroku Deployment

#### Step 1: Prepare for Heroku
```bash
# Install Heroku CLI
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Login to Heroku
heroku login

# Create Heroku app
heroku create smart-learning-platform

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secure_secret_key
```

#### Step 2: Deploy
```bash
# Add Heroku remote
git remote add heroku https://git.heroku.com/smart-learning-platform.git

# Deploy
git push heroku main

# Open app
heroku open
```

### Method 2: Railway Deployment

#### Step 1: Connect Repository
1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub
3. Connect your repository
4. Railway will auto-deploy

#### Step 2: Configure Environment
```bash
# In Railway dashboard, set environment variables:
NODE_ENV=production
PORT=3000
JWT_SECRET=your_secure_secret_key
```

### Method 3: DigitalOcean Droplet

#### Step 1: Create Droplet
1. Go to DigitalOcean
2. Create Ubuntu 20.04 droplet
3. Choose $5/month plan (1GB RAM)

#### Step 2: Server Setup
```bash
# SSH into your server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Install PM2 for process management
npm install -g pm2

# Clone your repository
git clone https://github.com/yourusername/smart-learning-platform.git
cd smart-learning-platform

# Install dependencies
npm install

# Start with PM2
pm2 start server.js --name "smart-learning"
pm2 startup
pm2 save
```

#### Step 3: Configure Nginx (Optional)
```bash
# Install Nginx
apt install nginx -y

# Create Nginx config
nano /etc/nginx/sites-available/smart-learning

# Add this configuration:
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
ln -s /etc/nginx/sites-available/smart-learning /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Method 4: Self-Hosted (School Server)

#### For Windows Server
1. **Install Node.js** on school server
2. **Copy project files** to server
3. **Run startup script**:
   ```cmd
   start.bat
   ```
4. **Access locally**: `http://server-ip:3000`

#### For Linux Server
1. **Install Node.js**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
2. **Copy project files**
3. **Run startup script**:
   ```bash
   ./start.sh
   ```
4. **Access locally**: `http://server-ip:3000`

## 🔒 HTTPS Setup (Recommended for Production)

### Using Let's Encrypt (Free SSL)
```bash
# Install Certbot
apt install certbot python3-certbot-nginx -y

# Get SSL certificate
certbot --nginx -d your-domain.com

# Auto-renewal
crontab -e
# Add this line:
0 12 * * * /usr/bin/certbot renew --quiet
```

## 📱 PWA Deployment Considerations

### 1. **Service Worker Registration**
- Ensure HTTPS for PWA features
- Test offline functionality
- Verify manifest.json accessibility

### 2. **Icon Requirements**
- Replace placeholder icons with actual PNG files
- Generate icons in multiple sizes (72x72 to 512x512)
- Use tools like [PWA Builder](https://www.pwabuilder.com/)

### 3. **Offline Testing**
```bash
# Test offline functionality
# 1. Load the app online
# 2. Disconnect internet
# 3. Verify app still works
# 4. Test quiz functionality offline
```

## 🚀 Quick Deployment Commands

### For Heroku:
```bash
# One-command deployment
git init
git add .
git commit -m "Initial deployment"
heroku create your-app-name
git push heroku main
```

### For Railway:
```bash
# Connect GitHub repo to Railway
# Railway handles the rest automatically
```

### For VPS:
```bash
# Upload files via SCP
scp -r . user@server-ip:/path/to/app

# SSH and start
ssh user@server-ip
cd /path/to/app
npm install
npm start
```

## 🔧 Production Optimizations

### 1. **Performance**
```javascript
// Enable compression in server.js
const compression = require('compression');
app.use(compression());

// Set cache headers
app.use(express.static('frontend', {
  maxAge: '1d'
}));
```

### 2. **Security**
```javascript
// Add security headers
const helmet = require('helmet');
app.use(helmet());

// Rate limiting
const rateLimit = require('express-rate-limit');
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
}));
```

### 3. **Monitoring**
```bash
# Install PM2 monitoring
pm2 install pm2-logrotate
pm2 monit
```

## 📊 Deployment Checklist

- [ ] Environment variables configured
- [ ] Database initialized
- [ ] HTTPS enabled (for production)
- [ ] Domain configured
- [ ] PWA icons replaced
- [ ] Offline functionality tested
- [ ] Performance optimized
- [ ] Security headers added
- [ ] Monitoring setup
- [ ] Backup strategy implemented

## 🆘 Troubleshooting

### Common Issues:

1. **Port already in use**:
   ```bash
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   ```

2. **Permission denied**:
   ```bash
   # Fix file permissions
   chmod +x start.sh
   ```

3. **Database not found**:
   ```bash
   # Ensure db directory exists
   mkdir -p db
   ```

4. **PWA not working**:
   - Check HTTPS requirement
   - Verify manifest.json path
   - Test service worker registration

## 📞 Support

For deployment issues:
1. Check server logs: `pm2 logs`
2. Verify environment variables
3. Test locally first
4. Check network connectivity
5. Review error messages

---

**Ready to deploy your Smart Learning Platform! 🚀**
