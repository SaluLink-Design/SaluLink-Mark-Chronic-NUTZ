# SaluLink Chronic App - Deployment Guide

## Quick Start

### Option 1: Automated Setup (Recommended)

```bash
# Make the startup script executable and run it
chmod +x start.sh
./start.sh
```

### Option 2: Manual Setup

#### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

#### Backend Setup

```bash
# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
```

## Testing the Application

### Run Test Suite

```bash
# Make test script executable
chmod +x test_app.py

# Run tests (ensure both servers are running)
python test_app.py
```

### Manual Testing

1. **Access the Application**
   - Frontend: <http://localhost:3000>
   - Backend API: <http://localhost:5000>

2. **Test Clinical Notes Analysis**
   - Navigate to "New Case"
   - Enter sample clinical notes:

     ```
     Patient presents with chest pain, shortness of breath, and fatigue. 
     History of hypertension and diabetes. ECG shows ST elevation. 
     Troponin levels elevated.
     ```

   - Click "Analyze Note"
   - Verify conditions are detected

3. **Test Complete Workflow**
   - Select ICD codes
   - Choose treatments
   - Select medicines
   - Upload evidence files
   - Export PDF

## Production Deployment

### Frontend Deployment (Vercel)

1. **Prepare for Production**

   ```bash
   npm run build
   ```

2. **Deploy to Vercel**

   ```bash
   npm install -g vercel
   vercel --prod
   ```

### Backend Deployment (Heroku)

1. **Create Procfile**

   ```
   web: python app.py
   ```

2. **Deploy to Heroku**

   ```bash
   heroku create salulink-chronic-app
   git add .
   git commit -m "Deploy SaluLink Chronic App"
   git push heroku main
   ```

### Docker Deployment

1. **Create Dockerfile**

   ```dockerfile
   FROM python:3.9-slim
   
   WORKDIR /app
   COPY requirements.txt .
   RUN pip install -r requirements.txt
   
   COPY . .
   EXPOSE 5000
   
   CMD ["python", "app.py"]
   ```

2. **Build and Run**

   ```bash
   docker build -t salulink-chronic-app .
   docker run -p 5000:5000 salulink-chronic-app
   ```

## Environment Configuration

### Frontend Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=SaluLink Chronic App
```

### Backend Environment Variables

Create `.env`:

```
FLASK_ENV=production
SECRET_KEY=your-secret-key-here
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=10485760
```

## Security Considerations

### File Upload Security

- File type validation
- File size limits (10MB)
- Secure filename handling
- Virus scanning (recommended for production)

### API Security

- CORS configuration
- Input validation
- Rate limiting
- Authentication (for production)

### Data Protection

- Encrypt sensitive data
- Secure file storage
- Regular backups
- GDPR compliance

## Monitoring and Logging

### Application Monitoring

- Health check endpoint: `/api/health`
- Error logging
- Performance metrics
- User analytics

### Log Files

- Application logs: `app.log`
- Error logs: `error.log`
- Access logs: `access.log`

## Troubleshooting

### Common Issues

1. **Port Already in Use**

   ```bash
   # Kill process using port 3000 or 5000
   lsof -ti:3000 | xargs kill -9
   lsof -ti:5000 | xargs kill -9
   ```

2. **Python Dependencies Issues**

   ```bash
   # Recreate virtual environment
   rm -rf venv
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Node.js Dependencies Issues**

   ```bash
   # Clear npm cache and reinstall
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **File Upload Issues**
   - Check upload directory permissions
   - Verify file size limits
   - Ensure allowed file types

### Debug Mode

#### Frontend Debug

```bash
# Enable debug logging
DEBUG=* npm run dev
```

#### Backend Debug

```bash
# Enable Flask debug mode
export FLASK_DEBUG=1
python app.py
```

## Performance Optimization

### Frontend Optimization

- Code splitting
- Image optimization
- Bundle analysis
- Caching strategies

### Backend Optimization

- Database indexing
- Query optimization
- Caching
- Load balancing

## Backup and Recovery

### Data Backup

```bash
# Backup case files
tar -czf cases_backup_$(date +%Y%m%d).tar.gz cases/

# Backup uploads
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz uploads/
```

### Recovery

```bash
# Restore from backup
tar -xzf cases_backup_20240115.tar.gz
tar -xzf uploads_backup_20240115.tar.gz
```

## Support and Maintenance

### Regular Maintenance

- Update dependencies monthly
- Monitor disk space
- Review logs weekly
- Backup data daily

### Support Contacts

- Technical Support: <support@salulink.com>
- Development Team: <dev@salulink.com>
- Emergency Contact: +27-XXX-XXXX

## Version History

- v1.0.0 - Initial release with core functionality
- v1.1.0 - Added evidence upload and PDF export
- v1.2.0 - Enhanced UI and case management

## License

Proprietary software for SaluLink medical applications.
All rights reserved.
