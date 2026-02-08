# Email Service Setup

The email service is now integrated into the application. It uses Nodemailer to send emails for password resets and welcome messages.

## Environment Variables

Add the following variables to your `.env` file:

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@storemanagement.com
```

## Email Provider Setup

### Gmail Setup

1. **Enable 2-Step Verification** (if not already enabled):
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Enable 2-Step Verification

2. **Generate App Password**:
   - Go to [App Passwords](https://myaccount.google.com/apppasswords)
   - Select "Mail" and your device
   - Copy the generated 16-character password
   - Use this password in `EMAIL_PASSWORD` (not your regular Gmail password)

3. **Configuration**:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_16_char_app_password
   ```

### Outlook/Hotmail Setup

```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@outlook.com
EMAIL_PASSWORD=your_password
```

### SendGrid Setup

```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=your_sendgrid_api_key
EMAIL_FROM=your_verified_sender@yourdomain.com
```

### Mailgun Setup

```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_mailgun_username
EMAIL_PASSWORD=your_mailgun_password
EMAIL_FROM=noreply@yourdomain.com
```

### Custom SMTP Server

```env
EMAIL_HOST=your_smtp_server.com
EMAIL_PORT=587
EMAIL_SECURE=false  # true for port 465, false for other ports
EMAIL_USER=your_username
EMAIL_PASSWORD=your_password
EMAIL_FROM=noreply@yourdomain.com
```

## Testing Email Service

1. **Start the server** - The email service will verify connection on startup
2. **Check console logs** - You should see:
   - `✅ Email service initialized` (if configured)
   - `⚠️  Email service not configured` (if not configured)

3. **Test Password Reset**:
   - Go to the forgot password page
   - Enter your email
   - Check your inbox for the reset link

## Development Mode

If email is not configured, the service will:
- Log emails to the console instead of sending them
- This allows development without email setup

## Features

- ✅ Password reset emails with styled HTML templates
- ✅ Welcome emails for new user registrations
- ✅ Automatic fallback to console logging in development
- ✅ Connection verification on server startup
- ✅ Error handling that doesn't break the application

## Email Templates

The service includes:
- **Password Reset Email**: Professional HTML template with reset link
- **Welcome Email**: Welcome message for new registrations

Both templates are responsive and include:
- Professional styling
- Clear call-to-action buttons
- Mobile-friendly design
- Security warnings where appropriate
