// Simple Terms for Solo Trader Launch
export default function SimpleTermsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl prose prose-slate">
      <h1>Terms of Service - Solo Trader Version</h1>
      <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-GB')}</p>
      <p><strong>Business:</strong> Mancunian Trades Post (Sole Trader)</p>
      <p><strong>Contact:</strong> info@mancuniantradespost.co.uk</p>

      <div className="bg-green-50 p-4 rounded-lg border border-green-200 mb-6">
        <p className="text-green-800 font-medium">✅ Simplified for Solo Launch</p>
        <p className="text-green-700 text-sm">These terms are streamlined for a sole trader business and will be upgraded as the business grows.</p>
      </div>

      <h2>1. What This Service Does</h2>
      <p>Mancunian Trades Post is a simple online platform where homeowners in Greater Manchester can find local tradespeople. I run this as a sole trader business.</p>

      <h2>2. How It Works</h2>
      <h3>For Homeowners:</h3>
      <ul>
        <li>Post your job for free</li>
        <li>Get quotes from local traders</li>
        <li>Choose who you want to hire</li>
        <li>Pay through our secure system</li>
      </ul>

      <h3>For Traders:</h3>
      <ul>
        <li>Create a free profile</li>
        <li>Quote on jobs that suit you</li>
        <li>Complete the work professionally</li>
        <li>Get paid (minus 8% platform fee)</li>
      </ul>

      <h2>3. Costs</h2>
      <div className="bg-blue-50 p-4 rounded-lg">
        <ul>
          <li><strong>Homeowners:</strong> Free to use</li>
          <li><strong>Traders:</strong> 8% commission on completed jobs only</li>
          <li><strong>No hidden fees</strong> - what you see is what you pay</li>
        </ul>
      </div>

      <h2>4. Your Responsibilities</h2>
      <h3>Everyone Must:</h3>
      <ul>
        <li>Be honest and accurate in your information</li>
        <li>Treat other users respectfully</li>
        <li>Follow UK laws</li>
        <li>Not use the platform for anything illegal</li>
      </ul>

      <h3>Traders Must Also:</h3>
      <ul>
        <li>Have proper insurance and qualifications</li>
        <li>Do quality work</li>
        <li>Be safe and follow regulations</li>
      </ul>

      <h2>5. What I Don't Do</h2>
      <p>Important: I just provide the platform. I don't:</p>
      <ul>
        <li>Employ any of the traders</li>
        <li>Guarantee the quality of work</li>
        <li>Get involved in disputes between customers and traders</li>
        <li>Provide any insurance coverage</li>
      </ul>

      <h2>6. Payments</h2>
      <ul>
        <li>All payments go through Stripe (secure and trusted)</li>
        <li>I take 8% commission from completed jobs</li>
        <li>Payment disputes are between customer and trader</li>
        <li>I can help facilitate communication</li>
      </ul>

      <h2>7. Cancellations and Refunds</h2>
      <ul>
        <li>You can cancel jobs before work starts</li>
        <li>If work has started, this must be agreed between customer and trader</li>
        <li>Platform fees are only charged on completed work</li>
        <li>Under UK law, you have 14 days cooling-off period for online purchases</li>
      </ul>

      <h2>8. Reviews</h2>
      <ul>
        <li>Please leave honest reviews based on your experience</li>
        <li>No fake reviews allowed</li>
        <li>I may remove inappropriate content</li>
      </ul>

      <h2>9. Your Data</h2>
      <ul>
        <li>I follow UK data protection laws (GDPR)</li>
        <li>Your information is kept secure</li>
        <li>Contact details are only shared when you accept a job</li>
        <li>You can ask me to delete your data anytime</li>
        <li>Full details in the Privacy Policy</li>
      </ul>

      <h2>10. Platform Rules</h2>
      <p><strong>Not allowed:</strong></p>
      <ul>
        <li>Taking payments outside the platform to avoid fees</li>
        <li>Fake accounts or reviews</li>
        <li>Harassment or abuse</li>
        <li>Posting illegal job requests</li>
      </ul>

      <h2>11. Problems and Liability</h2>
      <ul>
        <li>I provide the platform "as is" - it might sometimes have technical issues</li>
        <li>I'm not responsible for the quality of work done by traders</li>
        <li>If there are problems with the platform itself, my maximum liability is the fees you've paid</li>
        <li>Your UK consumer rights still apply</li>
      </ul>

      <h2>12. Account Suspension</h2>
      <p>I may suspend accounts for:</p>
      <ul>
        <li>Breaking these rules</li>
        <li>Fraudulent activity</li>
        <li>Too many complaints</li>
        <li>Not paying platform fees</li>
      </ul>

      <h2>13. Changes</h2>
      <ul>
        <li>I may update these terms as the business grows</li>
        <li>I'll email you about important changes</li>
        <li>Continuing to use the platform means you accept the changes</li>
      </ul>

      <h2>14. UK Law</h2>
      <ul>
        <li>These terms follow English law</li>
        <li>UK courts handle any disputes</li>
        <li>Your consumer rights under UK law are protected</li>
      </ul>

      <h2>15. Contact Me</h2>
      <div className="bg-slate-50 p-6 rounded-lg border">
        <p><strong>Get in Touch:</strong><br />
        Email: info@mancuniantradespost.co.uk<br />
        I'll respond within 48 hours<br />
        Business Hours: Monday-Friday, 9am-6pm</p>
        
        <p><strong>If You Have a Complaint:</strong><br />
        1. Email me first - I want to sort it out<br />
        2. If still not happy, contact Citizens Advice<br />
        3. You can also use small claims court for serious disputes</p>
      </div>

      <h2>16. Growing Business</h2>
      <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
        <p><strong>Future Updates:</strong> As this business grows and becomes more successful, I may:</p>
        <ul>
          <li>Upgrade to a Limited Company</li>
          <li>Add new features like subscriptions or insurance</li>
          <li>Update these terms to be more comprehensive</li>
        </ul>
        <p>I'll always give you notice of major changes and you can choose whether to continue.</p>
      </div>

      <div className="border-t pt-6 mt-8 text-sm text-gray-600">
        <p><strong>Business Type:</strong> Sole Trader (may upgrade to Limited Company)</p>
        <p><strong>Registered:</strong> HMRC Self-Employment</p>
        <p><strong>Insurance:</strong> Public Liability Coverage</p>
        <p><strong>Law:</strong> English and Welsh Law</p>
        <p><em>These terms are designed to be clear and fair for a small, growing business.</em></p>
      </div>
    </div>
  )
}