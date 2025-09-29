'use client'

import { useState, useEffect } from 'react';
import { FEATURE_FLAGS } from '../../config/features';
import SimpleTerms from './simple-terms';
import { Badge } from '@/components/ui/badge';

export default function TermsPage() {
  const [useSimpleTerms, setUseSimpleTerms] = useState(true);

  // Check if user has enabled advanced features
  useEffect(() => {
    const hasAdvancedFeatures = 
      FEATURE_FLAGS.SUBSCRIPTION_TIERS || 
      FEATURE_FLAGS.AI_QUOTE_BUILDER || 
      FEATURE_FLAGS.INSURANCE_MARKETPLACE;
    
    // Only use complex terms if advanced features are enabled
    setUseSimpleTerms(!hasAdvancedFeatures);
  }, []);

  // Simple terms for solo launch
  if (useSimpleTerms) {
    return (
      <div className="min-h-screen bg-white">
        {/* Header with business phase indicator */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
                <p className="text-gray-600 mt-2">Simple, clear terms for your peace of mind</p>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Solo Launch Phase
              </Badge>
            </div>
          </div>
        </div>
        
        <SimpleTerms />
      </div>
    );
  }

  // Advanced/comprehensive terms (existing complex terms)
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
              <p className="text-gray-600 mt-2">Comprehensive terms for our advanced platform</p>
            </div>
            <Badge variant="secondary" className="bg-purple-100 text-purple-800">
              Advanced Features Enabled
            </Badge>
          </div>
        </div>
      </div>

      <section className="container mx-auto px-4 py-8 max-w-4xl prose prose-slate">
        <h1>Terms of Service</h1>
      <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-GB')}</p>
      <p><strong>Contact:</strong> info@mancuniantradespost.co.uk</p>

      <h2>1. Agreement to Terms</h2>
      <p>By accessing and using Mancunian Trades Post ("the Platform"), you agree to be bound by these Terms of Service ("Terms") and our Privacy Policy. If you disagree with any part of these terms, you may not access the service.</p>

      <h2>2. Platform Description</h2>
      <p>Mancunian Trades Post is an online marketplace that connects homeowners and property managers ("Customers") with qualified tradespeople ("Traders") for various property maintenance and improvement services. We act as an intermediary platform and do not directly provide trade services.</p>

      <h2>3. User Accounts and Registration</h2>
      <h3>3.1 Account Creation</h3>
      <ul>
        <li>You must be at least 18 years old to create an account</li>
        <li>You must provide accurate, complete, and current information</li>
        <li>You are responsible for safeguarding your account credentials</li>
        <li>You must notify us immediately of any unauthorized account access</li>
      </ul>

      <h3>3.2 Trader Registration Requirements</h3>
      <ul>
        <li>Valid business registration or sole trader status</li>
        <li>Appropriate trade qualifications and certifications</li>
        <li>Current public liability insurance (minimum £2 million)</li>
        <li>Right to work in the UK</li>
        <li>We reserve the right to verify all submitted information</li>
      </ul>

      <h2>4. Service Usage Terms</h2>
      <h3>4.1 Permitted Use</h3>
      <ul>
        <li>Use the platform for legitimate trade service connections only</li>
        <li>Provide accurate job descriptions and contact information</li>
        <li>Respond promptly to communications through the platform</li>
        <li>Pay subscription fees and commissions as agreed</li>
      </ul>

      <h3>4.2 Prohibited Activities</h3>
      <ul>
        <li>Posting false, misleading, or fraudulent information</li>
        <li>Attempting to circumvent platform fees or commission structures</li>
        <li>Harassment, discrimination, or abusive behavior toward other users</li>
        <li>Posting jobs for illegal activities or adult services</li>
        <li>Using the platform to compete directly with our services</li>
        <li>Scraping or automated data collection from the platform</li>
      </ul>

      <h2>5. Payment Terms and Subscription Plans</h2>
      <h3>5.1 Subscription Plans</h3>
      <ul>
        <li><strong>Starter Plan:</strong> Free with limited features</li>
        <li><strong>Pro Plan:</strong> £29.99/month (ex VAT) with enhanced AI tools</li>
        <li><strong>Elite Plan:</strong> £99.99/month (ex VAT) with premium features</li>
      </ul>

      <h3>5.2 Commission Structure</h3>
      <ul>
        <li>5% commission on completed jobs facilitated through the platform</li>
        <li>Insurance sales: 25% commission on successful policies</li>
        <li>All prices include VAT where applicable</li>
      </ul>

      <h3>5.3 Payment Processing</h3>
      <ul>
        <li>Payments processed securely through Stripe</li>
        <li>Subscription fees charged monthly in advance</li>
        <li>Commissions deducted upon job completion</li>
        <li>Refunds subject to our Refund Policy (Section 13)</li>
      </ul>

      <h2>6. Consumer Rights (UK Consumer Rights Act 2015)</h2>
      <p>As a UK-based service, we comply with the Consumer Rights Act 2015:</p>
      <ul>
        <li><strong>Service Quality:</strong> Our platform services will be performed with reasonable care and skill</li>
        <li><strong>Service Description:</strong> Services will match our published descriptions</li>
        <li><strong>Reasonable Price:</strong> Where no price is agreed in advance, charges will be reasonable</li>
        <li><strong>Reasonable Time:</strong> Services will be completed within a reasonable time</li>
      </ul>

      <h3>6.1 Right to Reject</h3>
      <p>You have the right to reject our services if they do not meet the statutory requirements above, subject to our Terms and applicable law.</p>

      <h2>7. Distance Selling and Cancellation Rights</h2>
      <p>Under UK Consumer Contract Regulations, you have the right to cancel your subscription within 14 days of purchase without giving a reason:</p>
      <ul>
        <li>Cancellation period begins from the day after subscription purchase</li>
        <li>To cancel, contact info@mancuniantradespost.co.uk</li>
        <li>We will process refunds within 14 days of cancellation</li>
        <li>Refunds made to the original payment method</li>
      </ul>

      <h2>8. Data Protection and Privacy</h2>
      <p>We are committed to protecting your personal data in compliance with UK GDPR and Data Protection Act 2018:</p>
      <ul>
        <li>We are the data controller for personal data you provide</li>
        <li>Data is processed lawfully, fairly, and transparently</li>
        <li>Personal data is kept secure and not shared without consent</li>
        <li>You have rights to access, rectify, and erase your data</li>
        <li>Full details in our Privacy Policy</li>
      </ul>

      <h2>9. Insurance Services (FCA Compliance)</h2>
      <p>Our insurance marketplace is regulated by the Financial Conduct Authority:</p>
      <ul>
        <li>We act as an insurance intermediary, not an insurer</li>
        <li>All insurance products are underwritten by FCA-authorized insurers</li>
        <li>We are registered with the FCA for insurance distribution activities</li>
        <li>Complaints can be escalated to the Financial Ombudsman Service</li>
        <li>We are covered by the Financial Services Compensation Scheme</li>
      </ul>

      <h2>10. Platform Liability and Disclaimers</h2>
      <h3>10.1 Service Disclaimer</h3>
      <p>We provide a marketplace platform connecting traders and customers. We do not:</p>
      <ul>
        <li>Directly employ traders or provide trade services</li>
        <li>Guarantee the quality of work performed by traders</li>
        <li>Accept liability for disputes between traders and customers</li>
        <li>Warrant that the platform will be uninterrupted or error-free</li>
      </ul>

      <h3>10.2 Limitation of Liability</h3>
      <p>To the maximum extent permitted by law:</p>
      <ul>
        <li>Our total liability is limited to the fees you have paid in the last 12 months</li>
        <li>We exclude liability for indirect, consequential, or special damages</li>
        <li>Nothing excludes liability for death/personal injury caused by negligence</li>
        <li>Consumer statutory rights remain unaffected</li>
      </ul>

      <h2>11. Intellectual Property</h2>
      <p>All platform content, including design, text, graphics, and software, is owned by us or our licensors and protected by intellectual property laws. You may not:</p>
      <ul>
        <li>Copy, modify, or distribute platform content without permission</li>
        <li>Use our trademarks or branding without authorization</li>
        <li>Reverse engineer or attempt to extract source code</li>
      </ul>

      <h2>12. Third-Party Services</h2>
      <p>Our platform integrates with third-party services including:</p>
      <ul>
        <li><strong>Stripe:</strong> Payment processing (subject to Stripe's terms)</li>
        <li><strong>Insurance Providers:</strong> Each with their own terms and conditions</li>
        <li><strong>AI Services:</strong> For matching and analytics functionality</li>
      </ul>
      <p>Use of third-party services is subject to their respective terms and privacy policies.</p>

      <h2>13. Refund and Cancellation Policy</h2>
      <h3>13.1 Subscription Refunds</h3>
      <ul>
        <li>Monthly subscriptions can be cancelled at any time with 30 days' notice</li>
        <li>Annual subscriptions: pro-rata refund if cancelled within 14 days</li>
        <li>No refunds for partial months after the cooling-off period</li>
      </ul>

      <h3>13.2 Commission Refunds</h3>
      <ul>
        <li>Commission refunds considered on a case-by-case basis</li>
        <li>Refunds may be granted for platform technical failures</li>
        <li>No refunds for completed transactions or trader performance issues</li>
      </ul>

      <h2>14. Dispute Resolution</h2>
      <h3>14.1 Internal Complaints</h3>
      <p>For service complaints, contact info@mancuniantradespost.co.uk. We aim to resolve complaints within 8 weeks.</p>

      <h3>14.2 Alternative Dispute Resolution</h3>
      <ul>
        <li>Consumer disputes: Citizens Advice Consumer Service</li>
        <li>Insurance disputes: Financial Ombudsman Service</li>
        <li>Small claims: UK courts have jurisdiction</li>
      </ul>

      <h2>15. Platform Changes and Termination</h2>
      <h3>15.1 Service Changes</h3>
      <p>We may modify, suspend, or discontinue platform features with 30 days' notice where reasonably practicable.</p>

      <h3>15.2 Account Termination</h3>
      <p>We may terminate accounts for:</p>
      <ul>
        <li>Breach of these Terms</li>
        <li>Non-payment of subscription fees</li>
        <li>Fraudulent or illegal activity</li>
        <li>Damage to our reputation or other users</li>
      </ul>

      <h2>16. Force Majeure</h2>
      <p>We are not liable for delays or failures caused by circumstances beyond our reasonable control, including natural disasters, government actions, or technical failures of third-party services.</p>

      <h2>17. Governing Law and Jurisdiction</h2>
      <p>These Terms are governed by English law. Any disputes will be subject to the exclusive jurisdiction of the courts of England and Wales, except where EU/UK consumer protection laws mandate otherwise.</p>

      <h2>18. Severability and Modifications</h2>
      <p>If any provision of these Terms is deemed invalid, the remaining provisions remain in full force. We may update these Terms by posting changes on the platform with 30 days' notice for material changes.</p>

      <h2>19. Contact Information</h2>
      <div className="bg-slate-50 p-6 rounded-lg border">
        <p><strong>Mancunian Trades Post</strong><br />
        Email: info@mancuniantradespost.co.uk<br />
        Address: [Company Registered Address]<br />
        Company Registration: [Company Number]<br />
        VAT Number: [VAT Registration]</p>
        
        <p><strong>Regulatory Information:</strong><br />
        FCA Registration: [FCA Reference Number]<br />
        Data Protection Registration: [ICO Registration]</p>
      </div>

      <h2>20. Acceptance of Terms</h2>
      <p>By continuing to use our platform, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy.</p>

      <p><em>These Terms of Service comply with UK consumer protection law, including the Consumer Rights Act 2015, Consumer Contract Regulations, and Data Protection Act 2018.</em></p>
    </section>
    </div>
  );
}
