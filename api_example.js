// SME Cash Flow Augmentation Platform - API Example Implementation

const express = require('express');
const app = express();

// Middleware
app.use(express.json());

// Mock database (in real implementation, this would be PostgreSQL or similar)
const mockDatabase = {
  businesses: [
    {
      id: 'b1',
      name: 'Acme Widgets Inc.',
      industry: 'manufacturing',
      status: 'active'
    }
  ],
  cashFlowForecasts: [
    {
      id: 'f1',
      business_id: 'b1',
      forecast_date: '2023-12-01',
      forecast_type: 'daily',
      projected_inflow: 15000.00,
      projected_outflow: 18000.00,
      net_cash_flow: -3000.00,
      confidence_level: 0.85,
      forecast_data: {
        invoices_due: 12000.00,
        bills_to_pay: 15000.00,
        payroll: 8000.00,
        other_expenses: 3000.00
      }
    }
  ],
  cashFlowHealthScores: [
    {
      id: 's1',
      business_id: 'b1',
      score: 78,
      calculated_at: '2023-11-15T10:30:00Z',
      factors: {
        invoice_concentration: 0.35,
        payment_history_score: 85,
        seasonality_factor: 0.65,
        expense_volatility: 0.42,
        historical_cash_flow_score: 72
      },
      trend: 'improving'
    }
  ],
  jitCapitalAdvances: [],
  integrationConnections: [
    {
      id: 'i1',
      business_id: 'b1',
      platform: 'quickbooks',
      connection_status: 'connected',
      last_sync: '2023-11-15T09:00:00Z'
    }
  ]
};

// API Endpoints

// Get business cash flow forecast
app.get('/api/businesses/:businessId/forecast', (req, res) => {
  const { businessId } = req.params;
  const forecasts = mockDatabase.cashFlowForecasts.filter(f => f.business_id === businessId);
  
  // Find the forecast with the highest confidence level
  const primaryForecast = forecasts.reduce((prev, current) => 
    (prev.confidence_level > current.confidence_level) ? prev : current
  );
  
  res.json({
    success: true,
    data: primaryForecast,
    message: 'Cash flow forecast retrieved successfully'
  });
});

// Get business cash flow health score
app.get('/api/businesses/:businessId/health-score', (req, res) => {
  const { businessId } = req.params;
  const healthScore = mockDatabase.cashFlowHealthScores.find(s => s.business_id === businessId);
  
  res.json({
    success: true,
    data: healthScore,
    message: 'Cash flow health score retrieved successfully'
  });
});

// Get just-in-time capital eligibility
app.post('/api/businesses/:businessId/jit-capital/evaluate', (req, res) => {
  const { businessId } = req.params;
  const forecast = mockDatabase.cashFlowForecasts.find(f => f.business_id === businessId);
  const healthScore = mockDatabase.cashFlowHealthScores.find(s => s.business_id === businessId);
  
  // Simple evaluation logic
  let eligible = false;
  let advanceAmount = 0;
  let reason = '';
  
  if (forecast && healthScore) {
    if (forecast.net_cash_flow < 0 && forecast.confidence_level > 0.8) {
      // Business has negative cash flow but high confidence forecast
      eligible = true;
      // Calculate advance amount based on forecast gap and health score
      advanceAmount = Math.min(
        Math.abs(forecast.net_cash_flow) * 1.2, // 20% buffer
        (healthScore.score / 100) * 50000 // Max based on health score and cap
      );
      reason = 'Projected shortfall identified with high confidence';
    } else if (healthScore.score >= 70) {
      eligible = true;
      advanceAmount = (healthScore.score / 100) * 25000; // Lower amount for stable businesses
      reason = 'Business in good financial health';
    } else {
      reason = 'Business does not meet minimum health requirements';
    }
  } else {
    reason = 'Insufficient data for evaluation';
  }
  
  res.json({
    success: true,
    data: {
      eligible,
      advanceAmount: eligible ? Math.round(advanceAmount * 100) / 100 : 0,
      reason,
      forecast,
      healthScore
    },
    message: 'JIT capital eligibility evaluated'
  });
});

// Offer just-in-time capital advance
app.post('/api/businesses/:businessId/jit-capital/offer', (req, res) => {
  const { businessId } = req.params;
  const { amount, termDays, repaymentSource } = req.body;
  
  // Validate the request
  if (!amount || !termDays || !repaymentSource) {
    return res.status(400).json({
      success: false,
      message: 'Amount, termDays, and repaymentSource are required'
    });
  }
  
  // Create new JIT capital advance
  const newAdvance = {
    id: `adv_${Date.now()}`,
    business_id: businessId,
    amount: parseFloat(amount),
    term_days: parseInt(termDays),
    advance_date: new Date().toISOString().split('T')[0],
    repayment_date: new Date(Date.now() + parseInt(termDays) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    repayment_source: repaymentSource,
    status: 'offered',
    interest_rate: 0.05, // 5% for example
    fee_amount: parseFloat(amount) * 0.02, // 2% fee
    created_at: new Date().toISOString(),
    forecast_id: mockDatabase.cashFlowForecasts.find(f => f.business_id === businessId)?.id || null,
    underwriting_data: {
      health_score: mockDatabase.cashFlowHealthScores.find(s => s.business_id === businessId)?.score || 0,
      forecast_confidence: mockDatabase.cashFlowForecasts.find(f => f.business_id === businessId)?.confidence_level || 0
    }
  };
  
  mockDatabase.jitCapitalAdvances.push(newAdvance);
  
  res.json({
    success: true,
    data: newAdvance,
    message: 'JIT capital advance offered successfully'
  });
});

// Accept just-in-time capital advance
app.post('/api/jit-capital/:advanceId/accept', (req, res) => {
  const { advanceId } = req.params;
  
  const advance = mockDatabase.jitCapitalAdvances.find(a => a.id === advanceId);
  
  if (!advance) {
    return res.status(404).json({
      success: false,
      message: 'Advance not found'
    });
  }
  
  if (advance.status !== 'offered') {
    return res.status(400).json({
      success: false,
      message: 'Advance is not in offered status'
    });
  }
  
  // Update advance status to accepted and then funded
  advance.status = 'accepted';
  advance.funded_at = new Date().toISOString();
  
  // Simulate funding process
  setTimeout(() => {
    const fundedAdvance = mockDatabase.jitCapitalAdvances.find(a => a.id === advanceId);
    if (fundedAdvance) {
      fundedAdvance.status = 'funded';
    }
  }, 1000); // Simulate processing time
  
  res.json({
    success: true,
    data: advance,
    message: 'JIT capital advance accepted and being processed for funding'
  });
});

// Get all integrations for a business
app.get('/api/businesses/:businessId/integrations', (req, res) => {
  const { businessId } = req.params;
  const integrations = mockDatabase.integrationConnections.filter(i => i.business_id === businessId);
  
  res.json({
    success: true,
    data: integrations,
    message: 'Business integrations retrieved successfully'
  });
});

// Simulate webhook endpoint for receiving data from integrated platforms
app.post('/webhooks/:platform', (req, res) => {
  const { platform } = req.params;
  const payload = req.body;
  
  console.log(`Received webhook from ${platform}:`, JSON.stringify(payload, null, 2));
  
  // Process the webhook data based on platform
  switch(platform) {
    case 'quickbooks':
      // Process QuickBooks webhook
      console.log('Processing QuickBooks webhook...');
      break;
    case 'stripe':
      // Process Stripe webhook
      console.log('Processing Stripe webhook...');
      break;
    case 'shopify':
      // Process Shopify webhook
      console.log('Processing Shopify webhook...');
      break;
    default:
      console.log(`Unknown platform: ${platform}`);
  }
  
  res.json({
    success: true,
    message: 'Webhook received and processed'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'SME Cash Flow Augmentation API'
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`SME Cash Flow Augmentation API running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Example endpoints:`);
  console.log(`  GET  http://localhost:${PORT}/api/businesses/b1/forecast`);
  console.log(`  GET  http://localhost:${PORT}/api/businesses/b1/health-score`);
  console.log(`  POST http://localhost:${PORT}/api/businesses/b1/jit-capital/evaluate`);
});

module.exports = app;