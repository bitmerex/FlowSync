# SME Cash Flow Augmentation Platform - VPS Installation Guide

## Prerequisites

Before starting the installation, ensure your VPS meets the following requirements:

### System Requirements
- Ubuntu 20.04 LTS or higher (recommended)
- At least 4GB RAM (8GB recommended for production)
- At least 20GB disk space
- Node.js 16.x or higher
- MongoDB 4.4 or higher
- Redis 6.x or higher (for caching)
- PM2 process manager
- Nginx web server (for production)

### Security Requirements
- SSH access with key-based authentication
- Firewall configured (UFW recommended)
- SSL certificate (Let's Encrypt recommended)

## Step 1: Initial Server Setup

### Update System Packages
```bash
sudo apt update && sudo apt upgrade -y
```

### Install Essential Tools
```bash
sudo apt install -y curl wget git build-essential python3-dev nginx ufw certbot python3-certbot-nginx
```

### Configure Firewall
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

## Step 2: Install Node.js and NPM

### Install NodeSource Repository
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Verify Installation
```bash
node --version
npm --version
```

## Step 3: Install and Configure MongoDB

### Import MongoDB Public Key
```bash
curl -fsSL https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
```

### Add MongoDB Repository
```bash
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
```

### Update Package Database and Install MongoDB
```bash
sudo apt update
sudo apt install -y mongodb-org
```

### Start and Enable MongoDB
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Verify MongoDB Installation
```bash
sudo systemctl status mongod
```

## Step 4: Install and Configure Redis

### Install Redis
```bash
sudo apt install -y redis-server
```

### Configure Redis
```bash
sudo nano /etc/redis/redis.conf
```

Change `supervised no` to `supervised systemd` and `bind 127.0.0.1 ::1` to include your server's IP if needed.

### Restart Redis
```bash
sudo systemctl restart redis-server
sudo systemctl enable redis-server
```

## Step 5: Clone and Set Up the Application

### Create Application Directory
```bash
sudo mkdir -p /var/www/sme-cashflow-platform
sudo chown $USER:$USER /var/www/sme-cashflow-platform
cd /var/www/sme-cashflow-platform
```

### Clone the Repository
```bash
git clone https://github.com/your-organization/sme-cashflow-platform.git .
```

### Install Dependencies
```bash
npm install
```

## Step 6: Configure Environment Variables

### Create Environment File
```bash
cp .env.example .env
```

### Edit Environment Variables
```bash
nano .env
```

Configure the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=27017
DB_NAME=sme_cashflow
DB_USER=
DB_PASS=

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# API Configuration
PORT=5000
NODE_ENV=production

# Third-party API Keys (for integrations)
QUICKBOOKS_CLIENT_ID=your_quickbooks_client_id
QUICKBOOKS_CLIENT_SECRET=your_quickbooks_client_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
SHOPIFY_API_KEY=your_shopify_api_key
GUSTO_API_KEY=your_gusto_api_key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-email-password

# Encryption Keys
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

## Step 7: Set Up PM2 Process Manager

### Install PM2 Globally
```bash
npm install -g pm2
```

### Create PM2 Configuration File
```bash
nano ecosystem.config.js
```

Add the following configuration:

```javascript
module.exports = {
  apps: [{
    name: 'sme-cashflow-platform',
    script: './api_example.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: '/var/log/sme-cashflow-platform/err.log',
    out_file: '/var/log/sme-cashflow-platform/out.log',
    log_file: '/var/log/sme-cashflow-platform/combined.log',
    time: true,
    max_restarts: 10,
    restart_delay: 3000,
    watch: false,
    ignore_watch: ['node_modules', 'logs'],
    max_memory_restart: '1G'
  }]
};
```

### Create Log Directory
```bash
sudo mkdir -p /var/log/sme-cashflow-platform
sudo chown $USER:$USER /var/log/sme-cashflow-platform
```

### Start Application with PM2
```bash
pm2 start ecosystem.config.js --env production
```

### Set PM2 to Start on Boot
```bash
pm2 startup
pm2 save
```

## Step 8: Configure Nginx Reverse Proxy

### Create Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/sme-cashflow-platform
```

Add the following configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeout for long-running requests
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Logging
    access_log /var/log/nginx/sme-cashflow-platform.access.log;
    error_log /var/log/nginx/sme-cashflow-platform.error.log;
}
```

### Enable the Site
```bash
sudo ln -s /etc/nginx/sites-available/sme-cashflow-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Step 9: Set Up SSL Certificate (Optional but Recommended)

### Obtain SSL Certificate
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### Auto-renewal Cron Job
```bash
sudo crontab -e
```

Add the following line to auto-renew the certificate:
```
0 12 * * * /usr/bin/certbot renew --quiet
```

## Step 10: Database Setup

### Create Database and User
```bash
mongo
```

In the MongoDB shell:

```javascript
use sme_cashflow
db.createUser({
  user: "cashflow_user",
  pwd: "your-secure-password",
  roles: [
    { role: "readWrite", db: "sme_cashflow" },
    { role: "dbAdmin", db: "sme_cashflow" }
  ]
})
exit
```

### Update .env File
Update your .env file with the database credentials:

```env
DB_USER=cashflow_user
DB_PASS=your-secure-password
```

## Step 11: Final Configuration and Testing

### Restart Application
```bash
pm2 restart sme-cashflow-platform
```

### Check Application Status
```bash
pm2 status
pm2 logs sme-cashflow-platform
```

### Verify Installation
```bash
curl -I http://your-domain.com
```

## Step 12: Backup and Monitoring Setup

### Create Backup Script
```bash
mkdir -p /var/backups/sme-cashflow-platform
```

Create backup script:

```bash
nano /var/www/sme-cashflow-platform/scripts/backup.sh
```

```bash
#!/bin/bash

# Database backup
mongodump --db sme_cashflow --out /var/backups/sme-cashflow-platform/$(date +%Y%m%d_%H%M%S)_db_backup

# Application files backup
tar -czf /var/backups/sme-cashflow-platform/$(date +%Y%m%d_%H%M%S)_app_backup.tar.gz -C /var/www/sme-cashflow-platform .

# Remove backups older than 30 days
find /var/backups/sme-cashflow-platform -name "*.tar.gz" -mtime +30 -delete
find /var/backups/sme-cashflow-platform -name "*_db_backup" -mtime +30 -delete
```

### Make Script Executable
```bash
chmod +x /var/www/sme-cashflow-platform/scripts/backup.sh
```

### Set Up Cron Job for Daily Backups
```bash
crontab -e
```

Add the following line:
```
0 2 * * * /var/www/sme-cashflow-platform/scripts/backup.sh
```

## Troubleshooting

### Common Issues and Solutions

1. **Application Not Starting**
   - Check logs: `pm2 logs sme-cashflow-platform`
   - Verify environment variables: `pm2 env sme-cashflow-platform`
   - Check if MongoDB is running: `sudo systemctl status mongod`

2. **Nginx Configuration Issues**
   - Test configuration: `sudo nginx -t`
   - Check error logs: `sudo tail -f /var/log/nginx/error.log`

3. **Database Connection Issues**
   - Verify MongoDB is running: `sudo systemctl status mongod`
   - Check firewall: `sudo ufw status`
   - Test connection: `mongo --host localhost:27017`

4. **SSL Certificate Issues**
   - Check certificate status: `sudo certbot certificates`
   - Renew certificate: `sudo certbot renew --dry-run`

## Security Best Practices

1. **Regular Updates**: Keep system packages updated
2. **SSH Security**: Use key-based authentication, disable root login
3. **Database Security**: Use strong passwords, limit database access
4. **Firewall**: Only allow necessary ports
5. **Monitoring**: Set up monitoring for application and server health
6. **Backups**: Regular automated backups with off-site storage

## Post-Installation Checklist

- [ ] Application is accessible via domain
- [ ] SSL certificate is active (if configured)
- [ ] Database connection is working
- [ ] Third-party integrations are configured
- [ ] Backup script is working
- [ ] Monitoring is set up
- [ ] Security configurations are applied
- [ ] Firewall is properly configured