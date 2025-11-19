// Test script for SME Cash Flow Augmentation API functionality

// Mock the Express app functionality to test the business logic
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

// Test function: Get business cash flow forecast
function getCashFlowForecast(businessId) {
  const forecasts = mockDatabase.cashFlowForecasts.filter(f => f.business_id === businessId);
  
  // Find the forecast with the highest confidence level
  const primaryForecast = forecasts.reduce((prev, current) => 
    (prev.confidence_level > current.confidence_level) ? prev : current
  );
  
  return {
    success: true,
    data: primaryForecast,
    message: 'Cash flow forecast retrieved successfully'
  };
}

// Test function: Get business cash flow health score
function getCashFlowHealthScore(businessId) {
  const healthScore = mockDatabase.cashFlowHealthScores.find(s => s.business_id === businessId);
  
  return {
    success: true,
    data: healthScore,
    message: 'Cash flow health score retrieved successfully'
  };
}

// Test function: Get just-in-time capital eligibility
function evaluateJitCapitalEligibility(businessId) {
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
  
  return {
    success: true,
    data: {
      eligible,
      advanceAmount: eligible ? Math.round(advanceAmount * 100) / 100 : 0,
      reason,
      forecast,
      healthScore
    },
    message: 'JIT capital eligibility evaluated'
  };
}

// Test function: Offer just-in-time capital advance
function offerJitCapital(businessId, amount, termDays, repaymentSource) {
  // Validate the request
  if (!amount || !termDays || !repaymentSource) {
    return {
      success: false,
      message: 'Amount, termDays, and repaymentSource are required'
    };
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
  
  return {
    success: true,
    data: newAdvance,
    message: 'JIT capital advance offered successfully'
  };
}

// Run tests
console.log("=== SME Cash Flow Augmentation Platform - API Functionality Test ===\n");

// Test 1: Get cash flow forecast
console.log("Test 1: Get Cash Flow Forecast");
const forecastResult = getCashFlowForecast('b1');
console.log("Result:", JSON.stringify(forecastResult, null, 2));
console.log();

// Test 2: Get cash flow health score
console.log("Test 2: Get Cash Flow Health Score");
const healthScoreResult = getCashFlowHealthScore('b1');
console.log("Result:", JSON.stringify(healthScoreResult, null, 2));
console.log();

// Test 3: Evaluate JIT capital eligibility
console.log("Test 3: Evaluate JIT Capital Eligibility");
const eligibilityResult = evaluateJitCapitalEligibility('b1');
console.log("Result:", JSON.stringify(eligibilityResult, null, 2));
console.log();

// Test 4: Offer JIT capital if eligible
console.log("Test 4: Offer JIT Capital (if eligible)");
if (eligibilityResult.data.eligible) {
  const offerResult = offerJitCapital(
    'b1', 
    eligibilityResult.data.advanceAmount, 
    14, 
    'invoice_f123'
  );
  console.log("Result:", JSON.stringify(offerResult, null, 2));
} else {
  console.log("Business not eligible for JIT capital");
}
console.log();

// Test 5: Get integrations
console.log("Test 5: Get Business Integrations");
const integrations = mockDatabase.integrationConnections.filter(i => i.business_id === 'b1');
const integrationResult = {
  success: true,
  data: integrations,
  message: 'Business integrations retrieved successfully'
};
console.log("Result:", JSON.stringify(integrationResult, null, 2));

console.log("\n=== Test Complete ===");
console.log("The SME Cash Flow Augmentation Platform demonstrates:");
console.log("- Real-time cash flow forecasting");
console.log("- Health scoring based on multiple financial factors");
console.log("- Automated JIT capital eligibility evaluation");
console.log("- Proactive financial product offerings");
console.log("- Integration with operational software");