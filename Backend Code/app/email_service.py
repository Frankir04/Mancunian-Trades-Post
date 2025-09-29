"""
Email service for Mancunian Trades API
"""
import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME")
        self.smtp_password = os.getenv("SMTP_PASSWORD")
        self.from_email = os.getenv("FROM_EMAIL", "noreply@mancuniantradespost.com")

    async def send_email(self, 
                        to_emails: List[str], 
                        subject: str, 
                        html_body: str, 
                        text_body: Optional[str] = None):
        """Send email to recipients"""
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = self.from_email
            msg["To"] = ", ".join(to_emails)

            # Add text and HTML parts
            if text_body:
                text_part = MIMEText(text_body, "plain")
                msg.attach(text_part)
            
            html_part = MIMEText(html_body, "html")
            msg.attach(html_part)

            # Send email
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                if self.smtp_username and self.smtp_password:
                    server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)

            logger.info(f"Email sent successfully to {to_emails}")
            return True

        except Exception as e:
            logger.error(f"Failed to send email: {str(e)}")
            return False

    async def send_welcome_email(self, trader_email: str, trader_name: str, tier: str):
        """Send welcome email to new subscriber"""
        subject = f"Welcome to Mancunian Trades Post - {tier.title()} Plan!"
        
        html_body = f"""
        <html>
        <body>
            <h2>Welcome to Mancunian Trades Post, {trader_name}!</h2>
            <p>Thank you for joining our {tier.title()} plan. You're now part of Manchester's premier trades marketplace.</p>
            
            <h3>What's Next?</h3>
            <ul>
                <li>Complete your profile to start receiving leads</li>
                <li>Upload photos of your previous work</li>
                <li>Set your service areas and specialties</li>
                <li>Start responding to customer enquiries</li>
            </ul>
            
            <p>If you have any questions, our support team is here to help!</p>
            
            <p>Best regards,<br>The Mancunian Trades Post Team</p>
        </body>
        </html>
        """
        
        text_body = f"""
        Welcome to Mancunian Trades Post, {trader_name}!
        
        Thank you for joining our {tier.title()} plan. You're now part of Manchester's premier trades marketplace.
        
        What's Next?
        - Complete your profile to start receiving leads
        - Upload photos of your previous work  
        - Set your service areas and specialties
        - Start responding to customer enquiries
        
        If you have any questions, our support team is here to help!
        
        Best regards,
        The Mancunian Trades Post Team
        """
        
        return await self.send_email([trader_email], subject, html_body, text_body)

# Global email service instance
email_service = EmailService()