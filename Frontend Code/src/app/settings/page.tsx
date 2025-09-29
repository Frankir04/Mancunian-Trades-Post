'use client';

import { useState } from 'react';
import { 
  Settings, 
  User, 
  Shield, 
  Trash2, 
  Download, 
  Bell,
  CreditCard,
  MapPin,
  Briefcase,
  Star,
  Globe,
  Moon,
  Sun,
  Smartphone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  Clock,
  Phone,
  Camera,
  Save,
  Edit3,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import AccountDeletion from '@/app/components/AccountDeletion';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [darkMode, setDarkMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    marketing: false
  });
  const [availability, setAvailability] = useState({
    monday: { available: true, start: '08:00', end: '18:00' },
    tuesday: { available: true, start: '08:00', end: '18:00' },
    wednesday: { available: true, start: '08:00', end: '18:00' },
    thursday: { available: true, start: '08:00', end: '18:00' },
    friday: { available: true, start: '08:00', end: '18:00' },
    saturday: { available: false, start: '10:00', end: '16:00' },
    sunday: { available: false, start: '10:00', end: '16:00' }
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'business', label: 'Business Info', icon: Briefcase },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'billing', label: 'Billing & Plans', icon: CreditCard },
    { id: 'availability', label: 'Availability', icon: Calendar },
    { id: 'privacy', label: 'Privacy & Data', icon: Shield },
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'account', label: 'Account Security', icon: Lock },
  ];

  return (
    <div className="settings-page">
      <div className="container">
        <div className="settings-header">
          <h1>Account Settings</h1>
          <p>Manage your profile, privacy settings, and account preferences</p>
        </div>

        <div className="settings-layout">
          <div className="settings-sidebar">
            <nav className="settings-nav">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                  >
                    <Icon size={20} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="settings-content">
            {activeTab === 'profile' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Profile Information</h2>
                  <p>Update your personal details and profile photo</p>
                </div>
                
                {/* Profile Photo */}
                <div className="profile-photo-section">
                  <div className="profile-photo">
                    <div className="photo-placeholder">
                      <Camera size={24} />
                    </div>
                  </div>
                  <div className="photo-actions">
                    <button className="btn-secondary">
                      <Camera size={16} />
                      Change Photo
                    </button>
                    <p className="text-small">JPG, PNG or GIF. Max size 5MB.</p>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="firstName">First Name</label>
                      <input
                        type="text"
                        id="firstName"
                        defaultValue="John"
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="lastName">Last Name</label>
                      <input
                        type="text"
                        id="lastName"
                        defaultValue="Smith"
                        className="form-input"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      defaultValue="john.smith@example.com"
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        type="tel"
                        id="phone"
                        defaultValue="+44 7123 456 789"
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="location">Location</label>
                      <input
                        type="text"
                        id="location"
                        defaultValue="Manchester, UK"
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="bio">Professional Bio</label>
                    <textarea
                      id="bio"
                      rows={4}
                      placeholder="Tell customers about your experience and expertise..."
                      className="form-textarea"
                      defaultValue="Experienced electrician with 10+ years in residential and commercial work. Fully qualified and insured."
                    />
                  </div>

                  <button className="btn-primary">
                    <Save size={16} />
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'business' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Business Information</h2>
                  <p>Manage your trade details and service areas</p>
                </div>

                <div className="form-section">
                  <div className="form-group">
                    <label htmlFor="businessName">Business Name</label>
                    <input
                      type="text"
                      id="businessName"
                      defaultValue="Smith Electrical Services"
                      className="form-input"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="tradeType">Primary Trade</label>
                      <select id="tradeType" className="form-input">
                        <option value="electrician">Electrician</option>
                        <option value="plumber">Plumber</option>
                        <option value="builder">Builder</option>
                        <option value="carpenter">Carpenter</option>
                        <option value="decorator">Decorator</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="experience">Years Experience</label>
                      <input
                        type="number"
                        id="experience"
                        defaultValue="10"
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="services">Services Offered</label>
                    <div className="checkbox-grid">
                      {['Rewiring', 'Fault Finding', 'PAT Testing', 'Fuse Box Installation', 'Socket Installation', 'Lighting'].map(service => (
                        <label key={service} className="checkbox-item">
                          <input type="checkbox" defaultChecked />
                          <span>{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="serviceRadius">Service Radius (miles)</label>
                    <input
                      type="range"
                      id="serviceRadius"
                      min="5"
                      max="50"
                      defaultValue="25"
                      className="form-range"
                    />
                    <div className="range-labels">
                      <span>5 miles</span>
                      <span>25 miles</span>
                      <span>50+ miles</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="certifications">Certifications & Qualifications</label>
                    <textarea
                      id="certifications"
                      rows={3}
                      placeholder="List your qualifications, certifications, and licenses..."
                      className="form-textarea"
                      defaultValue="City & Guilds 2391 Electrical Testing, 18th Edition Wiring Regulations, NICEIC Approved Contractor"
                    />
                  </div>

                  <button className="btn-primary">
                    <Save size={16} />
                    Update Business Info
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Notification Preferences</h2>
                  <p>Choose how and when you want to be notified</p>
                </div>

                <div className="notification-sections">
                  <div className="notification-section">
                    <h3>Lead Notifications</h3>
                    <div className="notification-items">
                      <div className="notification-item">
                        <div className="notification-info">
                          <h4>New Lead Alerts</h4>
                          <p>Get notified immediately when new leads match your criteria</p>
                        </div>
                        <div className="notification-controls">
                          <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                          </label>
                        </div>
                      </div>

                      <div className="notification-channels">
                        <label className="channel-option">
                          <input type="checkbox" checked={notifications.email} onChange={(e) => setNotifications({...notifications, email: e.target.checked})} />
                          <Mail size={16} />
                          <span>Email</span>
                        </label>
                        <label className="channel-option">
                          <input type="checkbox" checked={notifications.sms} onChange={(e) => setNotifications({...notifications, sms: e.target.checked})} />
                          <Smartphone size={16} />
                          <span>SMS</span>
                        </label>
                        <label className="channel-option">
                          <input type="checkbox" checked={notifications.push} onChange={(e) => setNotifications({...notifications, push: e.target.checked})} />
                          <Bell size={16} />
                          <span>Push</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="notification-section">
                    <h3>Communication Notifications</h3>
                    <div className="notification-items">
                      <div className="notification-item">
                        <div className="notification-info">
                          <h4>Customer Messages</h4>
                          <p>When customers send you messages or quote requests</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>
                      <div className="notification-item">
                        <div className="notification-info">
                          <h4>Quote Responses</h4>
                          <p>When customers accept or decline your quotes</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="notification-section">
                    <h3>Account & Marketing</h3>
                    <div className="notification-items">
                      <div className="notification-item">
                        <div className="notification-info">
                          <h4>Account Updates</h4>
                          <p>Important account and billing notifications</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked disabled />
                          <span className="slider"></span>
                        </label>
                      </div>
                      <div className="notification-item">
                        <div className="notification-info">
                          <h4>Marketing & Tips</h4>
                          <p>Business tips, feature updates, and promotional offers</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" checked={notifications.marketing} onChange={(e) => setNotifications({...notifications, marketing: e.target.checked})} />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button className="btn-primary">
                  <Save size={16} />
                  Save Notification Settings
                </button>
              </div>
            )}

            {activeTab === 'billing' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Billing & Subscription</h2>
                  <p>Manage your subscription plan and payment methods</p>
                </div>

                {/* Current Plan */}
                <div className="billing-section">
                  <div className="current-plan">
                    <div className="plan-header">
                      <div className="plan-info">
                        <h3>Pro Plan</h3>
                        <p>£39.99 per month</p>
                      </div>
                      <div className="plan-status">
                        <CheckCircle className="status-icon success" size={20} />
                        <span>Active</span>
                      </div>
                    </div>
                    <div className="plan-features">
                      <ul>
                        <li>Up to 30 leads per month</li>
                        <li>AI-powered quote builder</li>
                        <li>Priority customer support</li>
                        <li>Advanced analytics dashboard</li>
                      </ul>
                      <button className="btn-secondary">Change Plan</button>
                    </div>
                  </div>

                  <div className="billing-info">
                    <h4>Payment Method</h4>
                    <div className="payment-method">
                      <div className="card-info">
                        <CreditCard size={24} />
                        <div>
                          <p>•••• •••• •••• 4242</p>
                          <p className="text-small">Expires 12/25</p>
                        </div>
                      </div>
                      <button className="btn-secondary">Update</button>
                    </div>

                    <h4>Billing History</h4>
                    <div className="billing-history">
                      {[
                        { date: '2024-12-01', amount: '£39.99', status: 'Paid' },
                        { date: '2024-11-01', amount: '£39.99', status: 'Paid' },
                        { date: '2024-10-01', amount: '£39.99', status: 'Paid' }
                      ].map((bill, index) => (
                        <div key={index} className="bill-item">
                          <div className="bill-date">{bill.date}</div>
                          <div className="bill-amount">{bill.amount}</div>
                          <div className="bill-status">{bill.status}</div>
                          <button className="btn-link">
                            <Download size={14} />
                            Invoice
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'availability' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Availability & Schedule</h2>
                  <p>Set your working hours and availability preferences</p>
                </div>

                <div className="availability-section">
                  <div className="availability-header">
                    <h3>Weekly Schedule</h3>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                      <span className="toggle-label">Available for emergency call-outs</span>
                    </label>
                  </div>

                  <div className="schedule-grid">
                    {Object.entries(availability).map(([day, schedule]) => (
                      <div key={day} className="day-schedule">
                        <div className="day-header">
                          <label className="day-toggle">
                            <input 
                              type="checkbox" 
                              checked={schedule.available}
                              onChange={(e) => setAvailability({
                                ...availability,
                                [day]: { ...schedule, available: e.target.checked }
                              })}
                            />
                            <span className="day-name">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                          </label>
                        </div>
                        
                        {schedule.available && (
                          <div className="time-inputs">
                            <input 
                              type="time" 
                              value={schedule.start}
                              onChange={(e) => setAvailability({
                                ...availability,
                                [day]: { ...schedule, start: e.target.value }
                              })}
                              className="time-input"
                            />
                            <span>to</span>
                            <input 
                              type="time" 
                              value={schedule.end}
                              onChange={(e) => setAvailability({
                                ...availability,
                                [day]: { ...schedule, end: e.target.value }
                              })}
                              className="time-input"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="availability-options">
                    <h4>Availability Preferences</h4>
                    <div className="preference-items">
                      <label className="preference-item">
                        <input type="checkbox" defaultChecked />
                        <div>
                          <h5>Same-day bookings</h5>
                          <p>Accept bookings for the same day (subject to availability)</p>
                        </div>
                      </label>
                      <label className="preference-item">
                        <input type="checkbox" defaultChecked />
                        <div>
                          <h5>Weekend work</h5>
                          <p>Available for weekend jobs at premium rates</p>
                        </div>
                      </label>
                      <label className="preference-item">
                        <input type="checkbox" />
                        <div>
                          <h5>Evening appointments</h5>
                          <p>Available for appointments after 6 PM</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <button className="btn-primary">
                    <Save size={16} />
                    Save Availability
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Privacy & Data Management</h2>
                  <p>Control your data and privacy preferences</p>
                </div>

                <div className="privacy-sections">
                  <div className="privacy-section">
                    <h3>Data Access & Control</h3>
                    <div className="privacy-items">
                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Export My Data</h4>
                          <p>Download a complete copy of all your personal data and account information</p>
                        </div>
                        <button className="btn-secondary">
                          <Download size={16} />
                          Request Export
                        </button>
                      </div>

                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Data Retention</h4>
                          <p>We keep your data for as long as your account is active. You can request deletion at any time.</p>
                        </div>
                        <button className="btn-secondary">
                          <Eye size={16} />
                          View Data Policy
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="privacy-section">
                    <h3>Profile Visibility</h3>
                    <div className="privacy-items">
                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Public Profile</h4>
                          <p>Allow customers to view your profile and previous work examples</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Contact Information</h4>
                          <p>Show your phone number and email to potential customers</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Location Sharing</h4>
                          <p>Share your approximate location with customers for better matching</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="privacy-section">
                    <h3>Communication Preferences</h3>
                    <div className="privacy-items">
                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Direct Contact</h4>
                          <p>Allow customers to contact you directly outside the platform</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="privacy-item">
                        <div className="privacy-info">
                          <h4>Review Responses</h4>
                          <p>Allow you to respond publicly to customer reviews</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button className="btn-primary">
                  <Save size={16} />
                  Save Privacy Settings
                </button>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>App Preferences</h2>
                  <p>Customize your app experience and interface</p>
                </div>

                <div className="preferences-sections">
                  <div className="preference-section">
                    <h3>Appearance</h3>
                    <div className="preference-items">
                      <div className="preference-item">
                        <div className="preference-info">
                          <h4>Theme</h4>
                          <p>Choose between light and dark modes</p>
                        </div>
                        <div className="theme-selector">
                          <button className={`theme-option ${!darkMode ? 'active' : ''}`} onClick={() => setDarkMode(false)}>
                            <Sun size={16} />
                            <span>Light</span>
                          </button>
                          <button className={`theme-option ${darkMode ? 'active' : ''}`} onClick={() => setDarkMode(true)}>
                            <Moon size={16} />
                            <span>Dark</span>
                          </button>
                        </div>
                      </div>

                      <div className="preference-item">
                        <div className="preference-info">
                          <h4>Language</h4>
                          <p>Select your preferred language</p>
                        </div>
                        <select className="form-input preference-select">
                          <option value="en">English (UK)</option>
                          <option value="en-us">English (US)</option>
                          <option value="es">Español</option>
                          <option value="fr">Français</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="preference-section">
                    <h3>Dashboard</h3>
                    <div className="preference-items">
                      <div className="preference-item">
                        <div className="preference-info">
                          <h4>Default View</h4>
                          <p>Choose what you see first when you log in</p>
                        </div>
                        <select className="form-input preference-select">
                          <option value="overview">Overview Dashboard</option>
                          <option value="leads">Recent Leads</option>
                          <option value="jobs">Active Jobs</option>
                          <option value="calendar">Calendar View</option>
                        </select>
                      </div>

                      <div className="preference-item">
                        <div className="preference-info">
                          <h4>Quick Actions</h4>
                          <p>Show quick action buttons on dashboard</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="preference-section">
                    <h3>Lead Preferences</h3>
                    <div className="preference-items">
                      <div className="preference-item">
                        <div className="preference-info">
                          <h4>Auto-Quote</h4>
                          <p>Automatically generate quotes for simple jobs</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="preference-item">
                        <div className="preference-info">
                          <h4>Lead Scoring</h4>
                          <p>Show AI-powered lead quality scores</p>
                        </div>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button className="btn-primary">
                  <Save size={16} />
                  Save Preferences
                </button>
              </div>
            )}

            {activeTab === 'account' && (
              <div className="tab-content">
                <div className="section-header">
                  <h2>Account Security</h2>
                  <p>Manage your account security and authentication</p>
                </div>

                <div className="security-sections">
                  <div className="security-section">
                    <h3>Password & Authentication</h3>
                    <div className="security-items">
                      <div className="security-item">
                        <div className="security-info">
                          <h4>Change Password</h4>
                          <p>Update your account password for better security</p>
                        </div>
                        <button className="btn-secondary">
                          <Lock size={16} />
                          Change Password
                        </button>
                      </div>

                      <div className="security-item">
                        <div className="security-info">
                          <h4>Two-Factor Authentication</h4>
                          <p>Add an extra layer of security with 2FA</p>
                        </div>
                        <div className="security-status">
                          <AlertCircle className="status-icon warning" size={20} />
                          <span>Not enabled</span>
                          <button className="btn-primary btn-small">Enable 2FA</button>
                        </div>
                      </div>

                      <div className="security-item">
                        <div className="security-info">
                          <h4>Login History</h4>
                          <p>View recent login activity and sessions</p>
                        </div>
                        <button className="btn-secondary">
                          <Eye size={16} />
                          View Activity
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="security-section">
                    <h3>Connected Devices</h3>
                    <div className="device-list">
                      <div className="device-item">
                        <div className="device-info">
                          <Smartphone size={20} />
                          <div>
                            <h5>iPhone 13 Pro</h5>
                            <p>Last active: 2 hours ago • Manchester, UK</p>
                          </div>
                        </div>
                        <span className="device-status current">Current</span>
                      </div>

                      <div className="device-item">
                        <div className="device-info">
                          <Globe size={20} />
                          <div>
                            <h5>Chrome on Windows</h5>
                            <p>Last active: 1 day ago • Manchester, UK</p>
                          </div>
                        </div>
                        <button className="btn-link danger">Sign out</button>
                      </div>
                    </div>
                  </div>

                  <div className="security-section danger-zone">
                    <h3>Danger Zone</h3>
                    <div className="danger-items">
                      <div className="danger-item">
                        <div className="danger-info">
                          <h4>Deactivate Account</h4>
                          <p>Temporarily disable your account (can be reactivated)</p>
                        </div>
                        <button className="btn-danger">Deactivate</button>
                      </div>

                      <AccountDeletion 
                        userId="current_user_id"
                        userType="trader"
                        userEmail="trader@example.com"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .settings-page {
          min-height: 100vh;
          background: #f9f9f9;
          padding: 40px 0;
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .settings-header {
          text-align: center;
          margin-bottom: 48px;
        }

        .settings-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 16px;
        }

        .settings-header p {
          font-size: 1.125rem;
          color: #666;
        }

        .settings-layout {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 40px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .settings-sidebar {
          background: white;
          border-radius: 16px;
          padding: 24px 0;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          height: fit-content;
          position: sticky;
          top: 24px;
        }

        .settings-nav {
          display: flex;
          flex-direction: column;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 24px;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
          color: #666;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .nav-item:hover {
          background: #f5f5f5;
          color: #1a1a1a;
        }

        .nav-item.active {
          background: #FFD700;
          color: #1a1a1a;
          font-weight: 600;
        }

        .settings-content {
          background: white;
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        }

        .section-header {
          margin-bottom: 32px;
        }

        .section-header h2 {
          font-size: 1.75rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 8px;
        }

        .section-header p {
          color: #666;
          font-size: 1rem;
        }

        /* Profile Photo Section */
        .profile-photo-section {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 32px;
          padding: 24px;
          background: #f8f9fa;
          border-radius: 12px;
        }

        .profile-photo {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          overflow: hidden;
          background: #e5e5e5;
        }

        .photo-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #666;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }

        .photo-actions h4 {
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 8px;
        }

        .text-small {
          font-size: 0.875rem;
          color: #666;
          margin-top: 8px;
        }

        /* Form Styles */
        .form-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-weight: 600;
          color: #1a1a1a;
        }

        .form-input, .form-textarea {
          padding: 12px 16px;
          border: 2px solid #e5e5e5;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.2s ease;
          font-family: inherit;
        }

        .form-input:focus, .form-textarea:focus {
          outline: none;
          border-color: #FFD700;
        }

        .form-textarea {
          resize: vertical;
          min-height: 100px;
        }

        .form-range {
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: #e5e5e5;
          outline: none;
          -webkit-appearance: none;
        }

        .form-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #FFD700;
          cursor: pointer;
        }

        .range-labels {
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          font-size: 0.875rem;
          color: #666;
        }

        .checkbox-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
          margin-top: 12px;
        }

        .checkbox-item {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .checkbox-item input {
          margin: 0;
        }

        /* Button Styles */
        .btn-primary {
          background: #1a1a1a;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
          align-self: flex-start;
        }

        .btn-primary:hover {
          background: #333;
        }

        .btn-small {
          padding: 8px 16px;
          font-size: 0.875rem;
        }

        .btn-secondary {
          background: white;
          color: #1a1a1a;
          border: 2px solid #e5e5e5;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-secondary:hover {
          border-color: #FFD700;
          background: #fffef0;
        }

        .btn-danger {
          background: #dc2626;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .btn-danger:hover {
          background: #b91c1c;
        }

        .btn-link {
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .btn-link:hover {
          color: #1a1a1a;
        }

        .btn-link.danger {
          color: #dc2626;
        }

        .btn-link.danger:hover {
          color: #b91c1c;
        }

        /* Notification Sections */
        .notification-sections {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .notification-section {
          padding-bottom: 32px;
          border-bottom: 1px solid #e5e5e5;
        }

        .notification-section:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .notification-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 20px;
        }

        .notification-items {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .notification-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
        }

        .notification-info h4 {
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .notification-info p {
          color: #666;
          font-size: 0.875rem;
        }

        .notification-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .notification-channels {
          display: flex;
          gap: 20px;
          margin-top: 16px;
          padding-left: 20px;
        }

        .channel-option {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 0.875rem;
          color: #666;
        }

        .channel-option input {
          margin: 0;
        }

        /* Toggle Switch */
        .toggle-switch {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }

        .toggle-switch input {
          display: none;
        }

        .slider {
          width: 48px;
          height: 24px;
          background: #e5e5e5;
          border-radius: 24px;
          position: relative;
          transition: background 0.2s ease;
          flex-shrink: 0;
        }

        .slider:before {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          top: 2px;
          left: 2px;
          transition: transform 0.2s ease;
        }

        .toggle-switch input:checked + .slider {
          background: #FFD700;
        }

        .toggle-switch input:checked + .slider:before {
          transform: translateX(24px);
        }

        .toggle-switch input:disabled + .slider {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .toggle-label {
          font-weight: 500;
          color: #1a1a1a;
        }

        /* Billing Section */
        .billing-section {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .current-plan {
          border: 2px solid #FFD700;
          border-radius: 12px;
          padding: 24px;
          background: #fffef0;
        }

        .plan-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .plan-info h3 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .plan-info p {
          color: #666;
          font-size: 1rem;
        }

        .plan-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #16a34a;
          font-weight: 500;
        }

        .status-icon.success {
          color: #16a34a;
        }

        .status-icon.warning {
          color: #f59e0b;
        }

        .plan-features {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
        }

        .plan-features ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .plan-features li {
          padding: 4px 0;
          color: #666;
        }

        .plan-features li:before {
          content: '✓';
          color: #16a34a;
          font-weight: bold;
          margin-right: 8px;
        }

        .billing-info h4 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 16px;
          margin-top: 32px;
        }

        .billing-info h4:first-child {
          margin-top: 0;
        }

        .payment-method {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          margin-bottom: 24px;
        }

        .card-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .card-info p {
          margin: 0;
          color: #1a1a1a;
        }

        .billing-history {
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          overflow: hidden;
        }

        .bill-item {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr auto;
          gap: 16px;
          align-items: center;
          padding: 16px;
          border-bottom: 1px solid #e5e5e5;
        }

        .bill-item:last-child {
          border-bottom: none;
        }

        .bill-date, .bill-amount, .bill-status {
          font-size: 0.875rem;
        }

        .bill-amount {
          font-weight: 600;
        }

        /* Availability Section */
        .availability-section {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .availability-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .availability-header h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1a1a1a;
        }

        .schedule-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 16px;
        }

        .day-schedule {
          padding: 20px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          background: white;
        }

        .day-header {
          margin-bottom: 16px;
        }

        .day-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-weight: 600;
        }

        .day-name {
          font-size: 1rem;
          color: #1a1a1a;
        }

        .time-inputs {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .time-input {
          padding: 8px 12px;
          border: 1px solid #e5e5e5;
          border-radius: 6px;
          font-size: 0.875rem;
        }

        .availability-options h4 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 20px;
        }

        .preference-items {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .preference-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          cursor: pointer;
        }

        .preference-item h5 {
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .preference-item p {
          margin: 0;
          color: #666;
          font-size: 0.875rem;
        }

        /* Privacy Sections */
        .privacy-sections {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .privacy-section {
          padding-bottom: 32px;
          border-bottom: 1px solid #e5e5e5;
        }

        .privacy-section:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .privacy-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 20px;
        }

        .privacy-items {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .privacy-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
        }

        .privacy-info h4 {
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .privacy-info p {
          color: #666;
          font-size: 0.875rem;
        }

        /* Preferences Sections */
        .preferences-sections {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .preference-section {
          padding-bottom: 32px;
          border-bottom: 1px solid #e5e5e5;
        }

        .preference-section:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .preference-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 20px;
        }

        .theme-selector {
          display: flex;
          gap: 12px;
        }

        .theme-option {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border: 2px solid #e5e5e5;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .theme-option.active {
          border-color: #FFD700;
          background: #fffef0;
        }

        .preference-select {
          max-width: 200px;
        }

        /* Security Sections */
        .security-sections {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .security-section {
          padding-bottom: 32px;
          border-bottom: 1px solid #e5e5e5;
        }

        .security-section:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .security-section.danger-zone {
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 12px;
          padding: 24px;
        }

        .security-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 20px;
        }

        .security-section.danger-zone h3 {
          color: #dc2626;
        }

        .security-items {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .security-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .security-info h4 {
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        .security-info p {
          color: #666;
          font-size: 0.875rem;
        }

        .security-status {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .device-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .device-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
        }

        .device-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .device-info h5 {
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .device-info p {
          margin: 0;
          color: #666;
          font-size: 0.875rem;
        }

        .device-status.current {
          background: #dcfce7;
          color: #16a34a;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .danger-items {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .danger-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .danger-info h4 {
          font-weight: 600;
          color: #dc2626;
          margin-bottom: 4px;
        }

        .danger-info p {
          color: #666;
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .settings-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .settings-sidebar {
            order: 2;
            position: static;
          }

          .settings-nav {
            flex-direction: row;
            overflow-x: auto;
            padding: 0 12px;
          }

          .nav-item {
            white-space: nowrap;
            min-width: fit-content;
            padding: 12px 16px;
          }

          .settings-content {
            padding: 24px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .profile-photo-section {
            flex-direction: column;
            text-align: center;
          }

          .notification-item, .privacy-item, .security-item {
            flex-direction: column;
            gap: 16px;
            align-items: flex-start;
          }

          .plan-features {
            flex-direction: column;
            gap: 16px;
          }

          .schedule-grid {
            grid-template-columns: 1fr;
          }

          .bill-item {
            grid-template-columns: 1fr;
            gap: 8px;
          }

          .device-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}