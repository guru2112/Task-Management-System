import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  // For Gmail, you'll need to:
  // 1. Enable 2-factor authentication on your Gmail account
  // 2. Generate an "App Password" from: https://myaccount.google.com/apppasswords
  // 3. Add these to your .env file
  
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // Your Gmail address
      pass: process.env.EMAIL_PASSWORD, // Your Gmail App Password (not regular password!)
    },
  });
};

// Email template for password reset
const getPasswordResetEmailTemplate = (resetUrl: string, userName: string) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #fef3e2;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3e2; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #ea580c 0%, #f59e0b 100%); padding: 40px 30px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">Reset Your Password</h1>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                    Hi ${userName},
                  </p>
                  
                  <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                    We received a request to reset your password for your TaskFlow account. Click the button below to create a new password:
                  </p>
                  
                  <!-- Reset Button -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                    <tr>
                      <td align="center">
                        <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #f59e0b 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(234, 88, 12, 0.3);">
                          Reset Password
                        </a>
                      </td>
                    </tr>
                  </table>
                  
                  <p style="margin: 20px 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                    Or copy and paste this link into your browser:
                  </p>
                  
                  <p style="margin: 0 0 20px; padding: 12px; background-color: #f9fafb; border-radius: 6px; color: #1f2937; font-size: 13px; word-break: break-all; font-family: 'Courier New', monospace;">
                    ${resetUrl}
                  </p>
                  
                  <div style="margin: 30px 0; padding: 16px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 6px;">
                    <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                      <strong>⏰ This link will expire in 1 hour</strong> for security reasons.
                    </p>
                  </div>
                  
                  <p style="margin: 20px 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                    If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                  <p style="margin: 0 0 10px; color: #6b7280; font-size: 14px;">
                    <strong style="background: linear-gradient(135deg, #ea580c 0%, #f59e0b 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">TaskFlow</strong> - Your Task Management System
                  </p>
                  <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                    This is an automated email. Please do not reply to this message.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// Send password reset email
export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if email is configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.error('❌ Email not configured. Set EMAIL_USER and EMAIL_PASSWORD in .env');
      
      // In development, log the reset URL instead
      if (process.env.NODE_ENV === 'development') {
        console.log('\n🔗 PASSWORD RESET LINK (Email not configured):');
        console.log('━'.repeat(80));
        console.log(`To: ${to}`);
        console.log(`Link: ${resetUrl}`);
        console.log('━'.repeat(80) + '\n');
        return { success: true }; // Return success in development mode
      }
      
      return { success: false, error: 'Email service not configured' };
    }

    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Reset Your TaskFlow Password',
      html: getPasswordResetEmailTemplate(resetUrl, userName),
      text: `Hi ${userName},\n\nWe received a request to reset your password. Click the link below to reset it:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you didn't request this, you can safely ignore this email.\n\nBest regards,\nTaskFlow Team`
    };

    await transporter.sendMail(mailOptions);
    
    console.log('✅ Password reset email sent to:', to);
    return { success: true };
    
  } catch (error: any) {
    console.error('❌ Error sending password reset email:', error);
    return { success: false, error: error.message };
  }
}

// Welcome email (optional - for new user registration)
export async function sendWelcomeEmail(
  to: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log('Email not configured - skipping welcome email');
      return { success: false, error: 'Email service not configured' };
    }

    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Welcome to TaskFlow! 🎉',
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; background-color: #fef3e2; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; padding: 40px;">
            <h1 style="color: #ea580c; margin-bottom: 20px;">Welcome to TaskFlow! 🎉</h1>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Hi ${userName},
            </p>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Thank you for joining TaskFlow! We're excited to help you manage your tasks efficiently.
            </p>
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Get started by logging in and creating your first task.
            </p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" 
               style="display: inline-block; background: linear-gradient(135deg, #ea580c 0%, #f59e0b 100%); color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; margin: 20px 0;">
              Go to Dashboard
            </a>
            <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
              Best regards,<br>
              The TaskFlow Team
            </p>
          </div>
        </body>
        </html>
      `,
      text: `Hi ${userName},\n\nWelcome to TaskFlow! Thank you for joining us.\n\nGet started by logging in at ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login\n\nBest regards,\nThe TaskFlow Team`
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent to:', to);
    return { success: true };
    
  } catch (error: any) {
    console.error('❌ Error sending welcome email:', error);
    return { success: false, error: error.message };
  }
}
