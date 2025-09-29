export default function PrivacyPage() {
  return (
    <section className="container mx-auto px-4 py-8 max-w-4xl prose prose-slate">
      <h1>Privacy Policy</h1>
      <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-GB')}</p>
      <p><strong>Contact:</strong> info@mancuniantradespost.co.uk</p>

      <h2>1. Introduction</h2>
      <p>Mancunian Trades Post ("we", "us", "our") is committed to protecting and respecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information in compliance with UK data protection laws, including the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.</p>

      <h2>2. Data Controller Information</h2>
      <div className="bg-slate-50 p-6 rounded-lg border">
        <p><strong>Data Controller:</strong> Mancunian Trades Post<br />
        <strong>Email:</strong> info@mancuniantradespost.co.uk<br />
        <strong>Address:</strong> [Registered Office Address]<br />
        <strong>ICO Registration:</strong> [ICO Registration Number]</p>
      </div>

      <h2>3. Legal Basis for Processing</h2>
      <p>We process your personal data under the following legal bases:</p>
      <ul>
        <li><strong>Contract Performance:</strong> To provide platform services and process payments</li>
        <li><strong>Legitimate Interests:</strong> For platform improvements, fraud prevention, and marketing</li>
        <li><strong>Legal Obligation:</strong> For compliance with financial regulations and tax requirements</li>
        <li><strong>Consent:</strong> For marketing communications and optional features (where required)</li>
      </ul>

      <h2>4. Information We Collect</h2>
      <h3>4.1 Information You Provide</h3>
      <ul>
        <li><strong>Account Information:</strong> Name, email address, phone number, password</li>
        <li><strong>Profile Information:</strong> Business details, trade qualifications, insurance documents</li>
        <li><strong>Job Information:</strong> Property details, service requirements, location, photos</li>
        <li><strong>Payment Information:</strong> Billing address, payment method details (processed by Stripe)</li>
        <li><strong>Communication Data:</strong> Messages sent through our platform, support inquiries</li>
        <li><strong>Identity Verification:</strong> ID documents, business registration certificates</li>
      </ul>

      <h3>4.2 Information We Collect Automatically</h3>
      <ul>
        <li><strong>Usage Data:</strong> Pages visited, time spent, click patterns, search queries</li>
        <li><strong>Device Information:</strong> IP address, browser type, operating system, device identifiers</li>
        <li><strong>Location Data:</strong> Approximate location based on IP address (with consent for precise location)</li>
        <li><strong>Cookies:</strong> Essential, functional, analytics, and marketing cookies (see Cookie Policy)</li>
      </ul>

      <h3>4.3 Information from Third Parties</h3>
      <ul>
        <li><strong>Background Checks:</strong> Criminal record checks, credit assessments (for traders)</li>
        <li><strong>Insurance Providers:</strong> Policy details, claims history (with your consent)</li>
        <li><strong>Social Media:</strong> Public profile information if you choose to link accounts</li>
        <li><strong>Analytics Services:</strong> Aggregated usage statistics and performance metrics</li>
      </ul>

      <h2>5. How We Use Your Information</h2>
      <h3>5.1 Service Provision</h3>
      <ul>
        <li>Creating and managing your account</li>
        <li>Matching traders with suitable jobs</li>
        <li>Processing payments and subscriptions</li>
        <li>Providing customer support</li>
        <li>Facilitating communication between users</li>
      </ul>

      <h3>5.2 Platform Improvement</h3>
      <ul>
        <li>AI algorithm training and improvement</li>
        <li>Analyzing user behavior to enhance features</li>
        <li>Conducting A/B testing for optimization</li>
        <li>Developing new services and features</li>
      </ul>

      <h3>5.3 Safety and Security</h3>
      <ul>
        <li>Verifying identity and preventing fraud</li>
        <li>Monitoring for suspicious activity</li>
        <li>Enforcing our Terms of Service</li>
        <li>Protecting against cyber threats</li>
      </ul>

      <h3>5.4 Legal and Regulatory</h3>
      <ul>
        <li>Complying with FCA insurance regulations</li>
        <li>Meeting tax reporting requirements</li>
        <li>Responding to legal requests</li>
        <li>Maintaining business records</li>
      </ul>

      <h2>6. Data Sharing and Disclosure</h2>
      <h3>6.1 With Your Consent</h3>
      <ul>
        <li><strong>Job Matching:</strong> Sharing trader profiles with customers and vice versa</li>
        <li><strong>Insurance Quotes:</strong> Sharing relevant details with insurance providers</li>
        <li><strong>Third-Party Integrations:</strong> Connecting with external services you authorize</li>
      </ul>

      <h3>6.2 Service Providers</h3>
      <ul>
        <li><strong>Stripe:</strong> Payment processing (subject to Stripe's privacy policy)</li>
        <li><strong>Cloud Hosting:</strong> Secure data storage and platform hosting</li>
        <li><strong>Email Services:</strong> Transactional and marketing email delivery</li>
        <li><strong>Analytics:</strong> Usage analysis and performance monitoring</li>
        <li><strong>Background Check Providers:</strong> Identity and credential verification</li>
      </ul>

      <h3>6.3 Legal Requirements</h3>
      <ul>
        <li>Law enforcement agencies (with valid legal requests)</li>
        <li>Regulatory authorities (FCA, ICO, HMRC)</li>
        <li>Courts and legal proceedings</li>
        <li>Emergency services (to prevent harm)</li>
      </ul>

      <h3>6.4 Business Transfers</h3>
      <p>In the event of a merger, acquisition, or sale of assets, your data may be transferred to the new entity, subject to the same privacy protections.</p>

      <h2>7. Data Retention</h2>
      <p>We retain personal data for as long as necessary to provide our services and comply with legal obligations:</p>
      <ul>
        <li><strong>Active Accounts:</strong> Data retained while account is active plus 7 years</li>
        <li><strong>Closed Accounts:</strong> Most data deleted within 30 days (some records kept for legal compliance)</li>
        <li><strong>Financial Records:</strong> 7 years for tax and regulatory compliance</li>
        <li><strong>Insurance Data:</strong> As required by FCA regulations (typically 7 years)</li>
        <li><strong>Marketing Data:</strong> Until consent is withdrawn or account deleted</li>
      </ul>

      <h2>8. Your Data Rights (UK GDPR)</h2>
      <p>Under UK data protection law, you have the following rights:</p>

      <h3>8.1 Right of Access</h3>
      <p>Request a copy of the personal data we hold about you. Contact info@mancuniantradespost.co.uk with your request.</p>

      <h3>8.2 Right to Rectification</h3>
      <p>Correct inaccurate or incomplete personal data. You can update most information through your account settings.</p>

      <h3>8.3 Right to Erasure ("Right to be Forgotten")</h3>
      <p>Request deletion of your personal data, subject to legal retention requirements.</p>

      <h3>8.4 Right to Restrict Processing</h3>
      <p>Limit how we use your data in certain circumstances, such as while disputing accuracy.</p>

      <h3>8.5 Right to Data Portability</h3>
      <p>Receive your data in a structured, machine-readable format or transfer it to another service.</p>

      <h3>8.6 Right to Object</h3>
      <p>Object to processing based on legitimate interests, including direct marketing.</p>

      <h3>8.7 Rights Related to Automated Decision-Making</h3>
      <p>You have rights regarding automated decisions that significantly affect you, including our AI matching algorithms.</p>

      <h2>9. Data Security</h2>
      <p>We implement robust security measures to protect your personal data:</p>
      <ul>
        <li><strong>Encryption:</strong> Data encrypted in transit (TLS 1.3) and at rest (AES-256)</li>
        <li><strong>Access Controls:</strong> Role-based access with multi-factor authentication</li>
        <li><strong>Regular Audits:</strong> Security assessments and vulnerability testing</li>
        <li><strong>Staff Training:</strong> Regular data protection training for all employees</li>
        <li><strong>Incident Response:</strong> Procedures for data breach detection and response</li>
        <li><strong>Third-Party Security:</strong> All service providers meet strict security standards</li>
      </ul>

      <h2>10. International Data Transfers</h2>
      <p>We primarily process data within the UK. Where data is transferred internationally:</p>
      <ul>
        <li>Transfers are to countries with adequate protection decisions</li>
        <li>Or protected by appropriate safeguards (Standard Contractual Clauses)</li>
        <li>Cloud providers may process data in multiple jurisdictions with appropriate protections</li>
        <li>You can request details of specific transfer mechanisms</li>
      </ul>

      <h2>11. Cookies and Tracking</h2>
      <p>We use cookies and similar technologies:</p>
      <ul>
        <li><strong>Essential Cookies:</strong> Required for platform functionality</li>
        <li><strong>Functional Cookies:</strong> Remember your preferences and settings</li>
        <li><strong>Analytics Cookies:</strong> Help us understand platform usage</li>
        <li><strong>Marketing Cookies:</strong> Used for targeted advertising (with consent)</li>
      </ul>
      <p>You can manage cookie preferences through your browser settings or our cookie consent banner.</p>

      <h2>12. Children's Privacy</h2>
      <p>Our services are not intended for children under 18. We do not knowingly collect personal data from children. If we become aware of such data, we will delete it promptly.</p>

      <h2>13. Marketing Communications</h2>
      <p>We may send you marketing communications about our services:</p>
      <ul>
        <li><strong>Email Marketing:</strong> Based on consent or legitimate interest (existing customers)</li>
        <li><strong>Opt-Out:</strong> Unsubscribe links in all marketing emails</li>
        <li><strong>Preferences:</strong> Manage communication preferences in your account settings</li>
        <li><strong>Suppression:</strong> We maintain suppression lists to honor opt-out requests</li>
      </ul>

      <h2>14. Data Breach Notification</h2>
      <p>In the unlikely event of a data breach that poses risks to your rights and freedoms:</p>
      <ul>
        <li>We will notify the ICO within 72 hours of becoming aware</li>
        <li>Affected individuals will be notified without undue delay</li>
        <li>We will provide clear information about the breach and remedial actions</li>
        <li>Regular security monitoring helps prevent and detect breaches quickly</li>
      </ul>

      <h2>15. Third-Party Links</h2>
      <p>Our platform may contain links to external websites. This Privacy Policy does not cover third-party sites. We recommend reviewing their privacy policies before providing personal information.</p>

      <h2>16. Changes to This Policy</h2>
      <p>We may update this Privacy Policy to reflect changes in our practices or legal requirements:</p>
      <ul>
        <li>Material changes will be notified by email or platform notification</li>
        <li>The updated policy will be posted on our website with the effective date</li>
        <li>Continued use of our services constitutes acceptance of the updated policy</li>
        <li>Previous versions are available on request</li>
      </ul>

      <h2>17. Contact and Complaints</h2>
      <h3>17.1 Privacy Inquiries</h3>
      <div className="bg-slate-50 p-6 rounded-lg border">
        <p><strong>Data Protection Contact:</strong><br />
        Email: info@mancuniantradespost.co.uk<br />
        Subject Line: "Privacy Inquiry"<br />
        Response Time: Within 30 days (1 month)</p>
      </div>

      <h3>17.2 Complaints Process</h3>
      <ol>
        <li><strong>Internal Complaint:</strong> Contact us first using the details above</li>
        <li><strong>ICO Complaint:</strong> If unsatisfied, contact the Information Commissioner's Office</li>
        <li><strong>ICO Details:</strong> ico.org.uk | 0303 123 1113 | Wycliffe House, Water Lane, Wilmslow SK9 5AF</li>
      </ol>

      <h2>18. Specific Privacy Rights for Insurance Services</h2>
      <p>For our FCA-regulated insurance services:</p>
      <ul>
        <li>Insurance data is processed under FCA guidelines</li>
        <li>Claims data may be shared with the Claims and Underwriting Exchange</li>
        <li>Insurance records are kept for regulatory requirements (typically 7 years)</li>
        <li>You can complain to the Financial Ombudsman Service about insurance data handling</li>
      </ul>

      <h2>19. Automated Decision-Making and Profiling</h2>
      <p>We use AI and automated systems for:</p>
      <ul>
        <li><strong>Job Matching:</strong> Algorithmic matching based on skills, location, and availability</li>
        <li><strong>Risk Assessment:</strong> Automated fraud detection and prevention</li>
        <li><strong>Pricing:</strong> Dynamic pricing based on market conditions</li>
        <li><strong>Your Rights:</strong> You can request human review of automated decisions that significantly affect you</li>
      </ul>

      <h2>20. Lawful Basis Summary</h2>
      <table className="min-w-full border-collapse border border-slate-300">
        <thead>
          <tr>
            <th className="border border-slate-300 p-2">Data Type</th>
            <th className="border border-slate-300 p-2">Lawful Basis</th>
            <th className="border border-slate-300 p-2">Purpose</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-slate-300 p-2">Account Data</td>
            <td className="border border-slate-300 p-2">Contract Performance</td>
            <td className="border border-slate-300 p-2">Service provision</td>
          </tr>
          <tr>
            <td className="border border-slate-300 p-2">Usage Analytics</td>
            <td className="border border-slate-300 p-2">Legitimate Interest</td>
            <td className="border border-slate-300 p-2">Platform improvement</td>
          </tr>
          <tr>
            <td className="border border-slate-300 p-2">Marketing Data</td>
            <td className="border border-slate-300 p-2">Consent</td>
            <td className="border border-slate-300 p-2">Marketing communications</td>
          </tr>
          <tr>
            <td className="border border-slate-300 p-2">Financial Records</td>
            <td className="border border-slate-300 p-2">Legal Obligation</td>
            <td className="border border-slate-300 p-2">Tax compliance</td>
          </tr>
        </tbody>
      </table>

      <p><em>This Privacy Policy complies with UK GDPR, Data Protection Act 2018, and FCA data protection requirements. It was last reviewed on {new Date().toLocaleDateString('en-GB')} and will be reviewed annually.</em></p>
    </section>
  )
}
