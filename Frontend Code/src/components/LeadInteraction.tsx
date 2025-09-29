"use client";

import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, 
  Phone, 
  Mail, 
  Upload, 
  Camera, 
  FileText, 
  Star, 
  Clock, 
  MapPin, 
  User,
  CheckCircle2,
  AlertCircle,
  Heart,
  Eye,
  Send,
  DollarSign
} from 'lucide-react';

interface Lead {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  project_type: string;
  description: string;
  budget_min: number;
  budget_max: number;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  created_at: string;
  status: 'new' | 'interested' | 'quoted' | 'contacted' | 'won' | 'lost';
  match_score?: number;
  images?: string[];
  requirements?: string[];
}

interface LeadInteractionProps {
  lead: Lead;
  onInteraction: (leadId: string, action: string, data?: any) => void;
  currentUserId: string;
  onStartChat?: (leadId: string) => void;
}

export default function LeadInteraction({ lead, onInteraction, currentUserId, onStartChat }: LeadInteractionProps) {
  const [showContactDetails, setShowContactDetails] = useState(false);
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteDescription, setQuoteDescription] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isInterested, setIsInterested] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'text-blue-600 bg-blue-100';
      case 'interested': return 'text-purple-600 bg-purple-100';
      case 'quoted': return 'text-orange-600 bg-orange-100';
      case 'contacted': return 'text-indigo-600 bg-indigo-100';
      case 'won': return 'text-green-600 bg-green-100';
      case 'lost': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleExpressInterest = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/leads/${lead.id}/interest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          trader_id: currentUserId,
          message: "I'm interested in this project and would like to discuss it further."
        })
      });
      
      if (response.ok) {
        setIsInterested(true);
        onInteraction(lead.id, 'express_interest');
      }
    } catch (error) {
      console.error('Failed to express interest:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevealContact = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/leads/${lead.id}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          trader_id: currentUserId
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setShowContactDetails(true);
        onInteraction(lead.id, 'reveal_contact', data);
      }
    } catch (error) {
      console.error('Failed to reveal contact:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitQuote = async () => {
    if (!quoteAmount || !quoteDescription) return;
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('trader_id', currentUserId);
      formData.append('amount', quoteAmount);
      formData.append('description', quoteDescription);
      
      // Add files if any
      selectedFiles.forEach((file, index) => {
        formData.append(`files`, file);
      });
      
      const response = await fetch(`/api/leads/${lead.id}/quote`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      if (response.ok) {
        setShowQuoteForm(false);
        setQuoteAmount('');
        setQuoteDescription('');
        setSelectedFiles([]);
        onInteraction(lead.id, 'submit_quote');
      }
    } catch (error) {
      console.error('Failed to submit quote:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{lead.project_type}</h3>
              {lead.match_score && (
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  {lead.match_score}% match
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {lead.location}
              </span>
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {new Date(lead.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          <div className="flex flex-col space-y-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getUrgencyColor(lead.urgency)}`}>
              {lead.urgency.charAt(0).toUpperCase() + lead.urgency.slice(1)} Priority
            </span>
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(lead.status)}`}>
              {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
            </span>
          </div>
        </div>

        {/* Customer Info */}
        <div className="flex items-center space-x-3 mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
            {lead.customer_name.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-gray-900">{lead.customer_name}</p>
            {showContactDetails ? (
              <div className="text-sm text-gray-600 space-y-1">
                <p className="flex items-center">
                  <Mail className="w-4 h-4 mr-1" />
                  {lead.customer_email}
                </p>
                <p className="flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  {lead.customer_phone}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Contact details hidden - reveal to view</p>
            )}
          </div>
        </div>

        {/* Budget */}
        <div className="mb-4 p-3 bg-green-50 rounded-lg">
          <div className="flex items-center text-green-800 mb-1">
            <DollarSign className="w-4 h-4 mr-1" />
            <span className="font-medium">Budget Range</span>
          </div>
          <p className="text-lg font-semibold text-green-900">
            £{lead.budget_min.toLocaleString()} - £{lead.budget_max.toLocaleString()}
          </p>
        </div>

        {/* Description */}
        <div className="mb-4">
          <h4 className="font-medium text-gray-900 mb-2">Project Description</h4>
          <p className="text-gray-700 text-sm leading-relaxed">{lead.description}</p>
        </div>

        {/* Requirements */}
        {lead.requirements && lead.requirements.length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-gray-900 mb-2">Requirements</h4>
            <ul className="space-y-1">
              {lead.requirements.map((req, index) => (
                <li key={index} className="flex items-start text-sm text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  {req}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Images */}
        {lead.images && lead.images.length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-gray-900 mb-2">Project Images</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {lead.images.map((image, index) => (
                <div key={index} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                  <img 
                    src={image} 
                    alt={`Project ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {!isInterested && (
            <button
              onClick={handleExpressInterest}
              disabled={isSubmitting}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition-colors"
            >
              <Heart className="w-4 h-4 mr-2" />
              Express Interest
            </button>
          )}
          
          {!showContactDetails && (
            <button
              onClick={handleRevealContact}
              disabled={isSubmitting}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" />
              Reveal Contact
            </button>
          )}
          
          <button
            onClick={() => setShowQuoteForm(true)}
            className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            <FileText className="w-4 h-4 mr-2" />
            Send Quote
          </button>
          
          {onStartChat && (
            <button
              onClick={() => onStartChat(lead.id)}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Start Chat
            </button>
          )}
        </div>

        {/* Quote Form Modal */}
        {showQuoteForm && (
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h4 className="font-medium text-gray-900 mb-3">Submit Your Quote</h4>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quote Amount (£)
                </label>
                <input
                  type="number"
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                  placeholder="Enter your quote amount"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quote Description
                </label>
                <textarea
                  value={quoteDescription}
                  onChange={(e) => setQuoteDescription(e.target.value)}
                  placeholder="Describe your approach, timeline, and what's included..."
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              
              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Supporting Documents (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      Click to upload files or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, DOC, JPG, PNG up to 10MB each
                    </p>
                  </label>
                </div>
                
                {/* Selected Files */}
                {selectedFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{file.name}</span>
                        <button
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={handleSubmitQuote}
                  disabled={isSubmitting || !quoteAmount || !quoteDescription}
                  className="flex-1 bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Quote'}
                </button>
                <button
                  onClick={() => setShowQuoteForm(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Updates */}
        {isInterested && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mt-4">
            <div className="flex items-center text-purple-800">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">Interest expressed successfully!</span>
            </div>
            <p className="text-sm text-purple-700 mt-1">
              The customer has been notified of your interest. They may contact you soon.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}