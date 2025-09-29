'use client'

import { useState } from 'react';
import { Trash2, AlertTriangle, Shield, Download } from 'lucide-react';

interface AccountDeletionProps {
  userId: string;
  userType: 'customer' | 'trader';
  userEmail: string;
}

export default function AccountDeletion({ userId, userType, userEmail }: AccountDeletionProps) {
  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [confirmationText, setConfirmationText] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [dataRequested, setDataRequested] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirmationText !== 'DELETE MY ACCOUNT') {
      alert('Please type "DELETE MY ACCOUNT" exactly to confirm');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch('/api/user/delete-account', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          confirmationText,
          userEmail
        }),
      });

      if (response.ok) {
        alert('Your account has been successfully deleted. You will be redirected to the homepage.');
        // Redirect to homepage after deletion
        window.location.href = '/';
      } else {
        const errorData = await response.json();
        alert(`Failed to delete account: ${errorData.message}`);
      }
    } catch (error) {
      alert('An error occurred while deleting your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const requestDataExport = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/user/export-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `mancunian-trades-data-${userId}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        setDataRequested(true);
      } else {
        alert('Failed to export data. Please try again.');
      }
    } catch (error) {
      alert('An error occurred while exporting your data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-deletion">
      <div className="danger-zone">
        <h3 className="danger-title">
          <AlertTriangle size={20} />
          Danger Zone
        </h3>
        
        <div className="danger-actions">
          <div className="action-card">
            <div className="action-info">
              <h4>Export Your Data</h4>
              <p>Download a copy of all your data before deleting your account (recommended).</p>
            </div>
            <button 
              onClick={requestDataExport}
              disabled={loading}
              className="btn btn-secondary"
            >
              <Download size={16} />
              {loading ? 'Exporting...' : 'Export Data'}
            </button>
          </div>

          <div className="action-card danger">
            <div className="action-info">
              <h4>Delete Account</h4>
              <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
            </div>
            <button 
              onClick={() => setShowDeletionModal(true)}
              className="btn btn-danger"
            >
              <Trash2 size={16} />
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Deletion Modal */}
      {showDeletionModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            {step === 1 && (
              <div className="modal-content">
                <div className="modal-header">
                  <h2>Are you sure you want to delete your account?</h2>
                </div>

                <div className="warning-section">
                  <AlertTriangle size={48} color="#dc2626" />
                  <div className="warning-text">
                    <h3>This action is permanent and cannot be undone</h3>
                    <p>When you delete your account, the following will happen:</p>
                  </div>
                </div>

                <div className="deletion-consequences">
                  <ul>
                    <li>Your profile and all personal information will be permanently deleted</li>
                    <li>All your job postings will be removed</li>
                    <li>Your reviews and ratings will be anonymized</li>
                    <li>You will lose access to all messages and conversations</li>
                    <li>Any active subscriptions will be cancelled</li>
                    {userType === 'trader' && (
                      <>
                        <li>Your trader profile will be removed from search results</li>
                        <li>All your job applications and quotes will be withdrawn</li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="gdpr-notice">
                  <Shield size={20} />
                  <div>
                    <h4>Your Data Rights</h4>
                    <p>
                      Under UK GDPR, we will retain some anonymized transaction data for legal and 
                      accounting purposes for up to 7 years. No personal identifiers will be kept.
                    </p>
                  </div>
                </div>

                <div className="modal-buttons">
                  <button 
                    onClick={() => setShowDeletionModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => setStep(2)}
                    className="btn btn-danger"
                  >
                    Continue with Deletion
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="modal-content">
                <div className="modal-header">
                  <h2>Final Confirmation</h2>
                </div>

                <div className="confirmation-section">
                  <p>
                    To confirm you want to permanently delete your account, please type{' '}
                    <strong>"DELETE MY ACCOUNT"</strong> in the box below:
                  </p>

                  <input
                    type="text"
                    value={confirmationText}
                    onChange={(e) => setConfirmationText(e.target.value)}
                    placeholder="Type: DELETE MY ACCOUNT"
                    className="confirmation-input"
                  />

                  <div className="final-warning">
                    <AlertTriangle size={16} />
                    <span>This action cannot be undone. All data will be permanently lost.</span>
                  </div>
                </div>

                <div className="modal-buttons">
                  <button 
                    onClick={() => setStep(1)}
                    className="btn btn-secondary"
                  >
                    Go Back
                  </button>
                  <button 
                    onClick={handleDeleteAccount}
                    disabled={loading || confirmationText !== 'DELETE MY ACCOUNT'}
                    className="btn btn-danger"
                  >
                    {loading ? 'Deleting Account...' : 'Delete My Account Forever'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .account-deletion {
          max-width: 600px;
        }

        .danger-zone {
          background: #fef2f2;
          border: 2px solid #fecaca;
          border-radius: 12px;
          padding: 1.5rem;
        }

        .danger-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #dc2626;
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .danger-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .action-card {
          background: white;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          padding: 1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }

        .action-card.danger {
          border-color: #fecaca;
          background: #fef2f2;
        }

        .action-info h4 {
          margin: 0 0 0.25rem 0;
          color: #1a1a1a;
          font-weight: 600;
        }

        .action-info p {
          margin: 0;
          color: #666;
          font-size: 0.9rem;
        }

        .btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          white-space: nowrap;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: #f5f5f5;
          color: #1a1a1a;
          border: 1px solid #e5e5e5;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #e5e5e5;
        }

        .btn-danger {
          background: #dc2626;
          color: white;
        }

        .btn-danger:hover:not(:disabled) {
          background: #b91c1c;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-container {
          background: white;
          border-radius: 12px;
          width: 100%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-content {
          padding: 2rem;
        }

        .modal-header h2 {
          margin: 0 0 1.5rem 0;
          color: #1a1a1a;
          font-size: 1.5rem;
        }

        .warning-section {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: #fef2f2;
          border-radius: 8px;
        }

        .warning-text h3 {
          margin: 0 0 0.5rem 0;
          color: #dc2626;
          font-size: 1.1rem;
        }

        .warning-text p {
          margin: 0;
          color: #666;
        }

        .deletion-consequences {
          margin-bottom: 1.5rem;
        }

        .deletion-consequences ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .deletion-consequences li {
          padding: 0.5rem 0;
          border-bottom: 1px solid #f5f5f5;
          color: #666;
        }

        .deletion-consequences li:before {
          content: "•";
          color: #dc2626;
          margin-right: 0.5rem;
          font-weight: bold;
        }

        .gdpr-notice {
          display: flex;
          gap: 0.75rem;
          padding: 1rem;
          background: #f0f9ff;
          border: 1px solid #bae6fd;
          border-radius: 8px;
          margin-bottom: 2rem;
        }

        .gdpr-notice h4 {
          margin: 0 0 0.25rem 0;
          color: #0369a1;
          font-size: 0.9rem;
        }

        .gdpr-notice p {
          margin: 0;
          color: #075985;
          font-size: 0.8rem;
          line-height: 1.4;
        }

        .confirmation-section p {
          margin-bottom: 1rem;
          color: #666;
        }

        .confirmation-input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e5e5e5;
          border-radius: 8px;
          font-size: 1rem;
          margin-bottom: 1rem;
        }

        .confirmation-input:focus {
          outline: none;
          border-color: #dc2626;
        }

        .final-warning {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #dc2626;
          font-size: 0.9rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
        }

        .modal-buttons {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        @media (max-width: 768px) {
          .action-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }

          .modal-content {
            padding: 1.5rem;
          }

          .modal-buttons {
            flex-direction: column;
          }

          .warning-section {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}