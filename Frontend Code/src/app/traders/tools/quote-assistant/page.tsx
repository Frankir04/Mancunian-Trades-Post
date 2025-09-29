'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card';
import { Button } from '@/app/components/ui/Button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/app/components/ui/select';
import { Badge } from '@/app/components/ui/Badge';
import { Separator } from '@/app/components/ui/Separator';
import { 
  Calculator, 
  FileText, 
  Download, 
  Send, 
  Plus,
  Trash2,
  Sparkles,
  Lightbulb,
  AlertTriangle,
  Clock,
  Award,
  CreditCard,
  Lock
} from 'lucide-react';
import { AIQuoteBuilder, QuoteTemplate, QuoteConfiguration, GeneratedQuote, QuoteLineItem } from '@/lib/ai-quote-builder';
import { useCapabilities } from '../../../../lib/useCapabilities';

export default function QuoteAssistantPage() {
  const traderId = 'tr_demo';
  const { data: caps, loading, error } = useCapabilities(traderId);
  
  const [generatedQuote, setGeneratedQuote] = useState<GeneratedQuote | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<QuoteTemplate | null>(null);
  const [availableTemplates, setAvailableTemplates] = useState<QuoteTemplate[]>([]);
  
  const [jobConfig, setJobConfig] = useState<Omit<QuoteConfiguration, 'template'>>({
    jobDescription: 'Leaking kitchen tap, slow drip, needs fixing.',
    tradeType: 'plumbing',
    propertyType: 'house',
    urgency: 'Medium',
    accessRestrictions: '',
    preferredMaterials: '',
    budgetRange: undefined
  });

  // Determine access level based on capabilities
  const level = useMemo<'none' | 'basic' | 'full'>(() => {
    if (!caps?.capabilities?.quoteBuilderAI) return 'none';
    // Full access if top-tier (profileAI also enabled)
    return caps?.capabilities?.profileAI ? 'full' : 'basic';
  }, [caps]);

  const subscriptionTier = useMemo<'Starter' | 'Pro' | 'Elite'>(() => {
    if (level === 'none') return 'Starter';
    if (level === 'basic') return 'Pro';
    return 'Elite';
  }, [level]);

  // Load templates based on access level
  useEffect(() => {
    if (level !== 'none') {
      const templates = AIQuoteBuilder.getTemplatesForTier(subscriptionTier);
      setAvailableTemplates(templates);
    }
  }, [level, subscriptionTier]);

  // Update template when trade type changes
  useEffect(() => {
    if (level !== 'none') {
      const template = AIQuoteBuilder.getTemplate(jobConfig.tradeType);
      setSelectedTemplate(template);
    }
  }, [jobConfig.tradeType, level]);

  const generateAIQuote = async () => {
    if (!jobConfig.jobDescription.trim()) {
      alert('Please provide a job description to generate a quote.');
      return;
    }

    const config: QuoteConfiguration = {
      ...jobConfig,
      template: selectedTemplate || undefined
    };

    const quote = AIQuoteBuilder.generateQuote(config);
    setGeneratedQuote(quote);
  };

  const addManualItem = () => {
    if (!generatedQuote) return;
    
    const newItem: QuoteLineItem = {
      id: `manual_${Date.now()}`,
      description: 'Custom item',
      category: 'other',
      quantity: 1,
      unit: 'item',
      unitPrice: 0,
      total: 0
    };
    
    const updatedItems = [...generatedQuote.lineItems, newItem];
    const subtotal = updatedItems.reduce((sum, item) => sum + item.total, 0);
    
    setGeneratedQuote({
      ...generatedQuote,
      lineItems: updatedItems,
      subtotal,
      total: subtotal + generatedQuote.contingency
    });
  };

  const updateQuoteItem = (itemId: string, field: keyof QuoteLineItem, value: any) => {
    if (!generatedQuote) return;
    
    const updatedItems = generatedQuote.lineItems.map(item => {
      if (item.id === itemId) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
          updated.total = updated.quantity * updated.unitPrice;
        }
        return updated;
      }
      return item;
    });
    
    const subtotal = updatedItems.reduce((sum, item) => sum + item.total, 0);
    
    setGeneratedQuote({
      ...generatedQuote,
      lineItems: updatedItems,
      subtotal,
      total: subtotal + generatedQuote.contingency
    });
  };

  const removeQuoteItem = (itemId: string) => {
    if (!generatedQuote) return;
    
    const updatedItems = generatedQuote.lineItems.filter(item => item.id !== itemId);
    const subtotal = updatedItems.reduce((sum, item) => sum + item.total, 0);
    
    setGeneratedQuote({
      ...generatedQuote,
      lineItems: updatedItems,
      subtotal,
      total: subtotal + generatedQuote.contingency
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-3 mb-8">
          <Calculator className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">AI Quote Assistant</h1>
            <p className="text-gray-600">Loading capabilities...</p>
          </div>
        </div>
      </div>
    );
  }

  if (level === 'none') {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-3 mb-8">
          <Calculator className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">AI Quote Assistant</h1>
            <p className="text-gray-600">Professional quotes with AI-powered templates</p>
          </div>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Lock className="h-6 w-6 text-gray-400" />
              Premium Feature
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            <p className="text-gray-600">
              The AI Quote Assistant is available on Pro and Elite plans.
            </p>
            <div className="space-y-2">
              <h3 className="font-semibold">Features you&apos;ll unlock:</h3>
              <ul className="text-left text-sm text-gray-600 space-y-1">
                <li>• Professional quote templates by trade</li>
                <li>• AI-powered line item suggestions</li>
                <li>• Risk analysis and timeline estimates</li>
                <li>• Customizable terms and warranties</li>
                <li>• PDF generation and client sending</li>
              </ul>
            </div>
            <Button asChild>
              <a href="/pricing">
                Upgrade to unlock
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Calculator className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">
              AI Quote Assistant {level === 'full' ? '(Elite)' : '(Pro)'}
            </h1>
            <p className="text-gray-600">
              {level === 'full' 
                ? 'Professional quotes with premium AI features and templates' 
                : 'Generate clear, professional quotes with AI assistance'
              }
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-sm">
          {subscriptionTier} Plan
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Job Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="jobDescription">Job Description *</Label>
              <Textarea
                id="jobDescription"
                placeholder="Describe the work required in detail..."
                value={jobConfig.jobDescription}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setJobConfig(prev => ({ ...prev, jobDescription: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tradeType">Trade Type</Label>
                <Select 
                  value={jobConfig.tradeType} 
                  onChange={(e) => setJobConfig(prev => ({ ...prev, tradeType: e.target.value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plumbing">Plumbing</SelectItem>
                    <SelectItem value="electrical">Electrical</SelectItem>
                    <SelectItem value="heating">Heating</SelectItem>
                    <SelectItem value="carpentry">Carpentry</SelectItem>
                    <SelectItem value="painting">Painting</SelectItem>
                    <SelectItem value="roofing">Roofing</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="propertyType">Property Type</Label>
                <Select 
                  value={jobConfig.propertyType} 
                  onChange={(e) => setJobConfig(prev => ({ ...prev, propertyType: e.target.value as 'house' | 'flat' | 'commercial' }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="house">House</SelectItem>
                    <SelectItem value="flat">Flat</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="urgency">Urgency</Label>
                <Select 
                  value={jobConfig.urgency} 
                  onChange={(e) => setJobConfig(prev => ({ ...prev, urgency: e.target.value as 'Low' | 'Medium' | 'High' | 'Emergency' }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="accessRestrictions">Access Issues</Label>
                <Input
                  id="accessRestrictions"
                  placeholder="e.g., narrow stairs"
                  value={jobConfig.accessRestrictions}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setJobConfig(prev => ({ ...prev, accessRestrictions: e.target.value }))}
                />
              </div>
            </div>

            {level === 'full' && (
              <div>
                <Label htmlFor="preferredMaterials">Material Preferences</Label>
                <Input
                  id="preferredMaterials"
                  placeholder="e.g., premium fittings, eco-friendly"
                  value={jobConfig.preferredMaterials}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setJobConfig(prev => ({ ...prev, preferredMaterials: e.target.value }))}
                />
              </div>
            )}

            <Button 
              onClick={generateAIQuote} 
              className="w-full"
              disabled={!jobConfig.jobDescription.trim()}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate AI Quote
            </Button>

            {level === 'basic' && (
              <div className="text-center pt-2">
                <Button variant="outline" size="sm" asChild>
                  <a href="/pricing">Unlock Elite Features</a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Template Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Template Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedTemplate ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">{selectedTemplate.name}</h3>
                  <p className="text-sm text-gray-600">{selectedTemplate.description}</p>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Included Services:</h4>
                  <div className="space-y-1">
                    {selectedTemplate.includedServices.slice(0, level === 'full' ? -1 : 3).map((service, index) => (
                      <Badge key={index} variant="secondary" className="text-xs mr-1 mb-1">
                        {service}
                      </Badge>
                    ))}
                    {level === 'basic' && selectedTemplate.includedServices.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{selectedTemplate.includedServices.length - 3} more on Elite
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Standard Items:</h4>
                  <div className="space-y-2">
                    {selectedTemplate.defaultItems.slice(0, 3).map((item, index) => (
                      <div key={index} className="text-sm flex justify-between">
                        <span>{item.description}</span>
                        <span>£{item.unitPrice}/{item.unit}</span>
                      </div>
                    ))}
                    {selectedTemplate.defaultItems.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{selectedTemplate.defaultItems.length - 3} more items
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Select a trade type to see available templates</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Generated Quote */}
      {generatedQuote && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Quote #{generatedQuote.id}
                </div>
                <Badge variant="outline">
                  Valid until {generatedQuote.validUntil.toLocaleDateString()}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Line Items */}
                <div className="space-y-2">
                  {generatedQuote.lineItems.map(item => (
                    <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        {level === 'full' ? (
                          <Input
                            value={item.description}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateQuoteItem(item.id, 'description', e.target.value)}
                            className="font-medium mb-1 border-none bg-transparent p-0 h-auto"
                          />
                        ) : (
                          <div className="font-medium mb-1">{item.description}</div>
                        )}
                        <div className="text-sm text-gray-600 flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {item.category}
                          </Badge>
                          {level === 'full' ? (
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                value={item.quantity}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateQuoteItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                className="w-16 h-6 text-xs"
                              />
                              <span>{item.unit} ×</span>
                              <Input
                                type="number"
                                value={item.unitPrice}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateQuoteItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                className="w-20 h-6 text-xs"
                              />
                            </div>
                          ) : (
                            <span>{item.quantity} {item.unit} × £{item.unitPrice.toFixed(2)}</span>
                          )}
                          {item.isOptional && <span className="ml-2 text-orange-600">(Optional)</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <span className="font-semibold">£{item.total.toFixed(2)}</span>
                        {level === 'full' && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => removeQuoteItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {level === 'full' && (
                  <Button variant="outline" onClick={addManualItem} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Custom Item
                  </Button>
                )}

                <Separator />

                {/* Quote Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>£{generatedQuote.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Contingency ({((generatedQuote.contingency / generatedQuote.subtotal) * 100).toFixed(0)}%):</span>
                    <span>£{generatedQuote.contingency.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>£{generatedQuote.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Quote Actions */}
                <div className="flex gap-3 mt-6">
                  <Button className="flex-1" disabled={level === 'basic'}>
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF {level === 'basic' && '(Elite)'}
                  </Button>
                  <Button variant="outline" className="flex-1" disabled={level === 'basic'}>
                    <Send className="h-4 w-4 mr-2" />
                    Send Quote {level === 'basic' && '(Elite)'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Insights - Full version only */}
          {level === 'full' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {generatedQuote.aiInsights.riskFactors.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      Risk Factors
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {generatedQuote.aiInsights.riskFactors.map((risk, index) => (
                        <p key={index} className="text-xs text-gray-600">{risk}</p>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Lightbulb className="h-4 w-4 text-blue-500" />
                    AI Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    {generatedQuote.aiInsights.suggestions.map((suggestion, index) => (
                      <p key={index} className="text-xs text-gray-600">{suggestion}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-green-500" />
                    Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm font-medium">{generatedQuote.aiInsights.timelineEstimate}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Award className="h-4 w-4 text-purple-500" />
                    Warranty
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-gray-600">{generatedQuote.warranty}</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Terms and Payment - Simplified for basic */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Terms & Conditions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {generatedQuote.terms.slice(0, level === 'full' ? -1 : 2).map((term, index) => (
                    <p key={index} className="text-sm text-gray-600">• {term}</p>
                  ))}
                  {level === 'basic' && generatedQuote.terms.length > 2 && (
                    <p className="text-xs text-gray-500">Additional terms available on Elite plan</p>
                  )}
                </div>
                
                <Separator className="my-4" />
                
                <div className="space-y-2">
                  <h4 className="font-medium">Inclusions:</h4>
                  {generatedQuote.inclusions.slice(0, level === 'full' ? -1 : 3).map((inclusion, index) => (
                    <p key={index} className="text-sm text-gray-600">✓ {inclusion}</p>
                  ))}
                </div>

                {level === 'full' && (
                  <div className="space-y-2 mt-4">
                    <h4 className="font-medium">Exclusions:</h4>
                    {generatedQuote.exclusions.map((exclusion, index) => (
                      <p key={index} className="text-sm text-gray-600">✗ {exclusion}</p>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="h-5 w-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Payment Terms:</h4>
                    <p className="text-sm text-gray-600">{generatedQuote.paymentTerms}</p>
                  </div>

                  {level === 'full' && generatedQuote.aiInsights.materialAlternatives.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Material Options:</h4>
                      <div className="space-y-1">
                        {generatedQuote.aiInsights.materialAlternatives.map((alt, index) => (
                          <p key={index} className="text-xs text-gray-600">• {alt}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Total Investment:</strong> £{generatedQuote.total.toFixed(2)}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      Professional installation with {generatedQuote.aiInsights.timelineEstimate.toLowerCase()}
                    </p>
                  </div>

                  {level === 'basic' && (
                    <div className="bg-amber-50 p-3 rounded-lg">
                      <p className="text-xs text-amber-800">
                        <Lock className="h-3 w-3 inline mr-1" />
                        Upgrade to Elite for PDF export, email sending, and advanced customization
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
