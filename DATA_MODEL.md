# SME Cash Flow Augmentation Platform - Data Model

## Core Entities

### 1. Business Entity
```
Business {
  id: UUID
  name: String
  legal_name: String
  tax_id: String
  industry: String
  created_at: DateTime
  updated_at: DateTime
  settings: JSON
  status: Enum('active', 'inactive', 'suspended')
}
```

### 2. User Account
```
User {
  id: UUID
  email: String
  first_name: String
  last_name: String
  role: Enum('admin', 'finance_manager', 'accountant', 'viewer')
  business_id: UUID (foreign key)
  created_at: DateTime
  updated_at: DateTime
  last_login: DateTime
}
```

### 3. Integration Connection
```
IntegrationConnection {
  id: UUID
  business_id: UUID (foreign key)
  platform: Enum('quickbooks', 'stripe', 'shopify', 'xero', 'gusto', 'salesforce', 'hubspot')
  connection_status: Enum('connected', 'disconnected', 'error')
  credentials: Encrypted JSON
  last_sync: DateTime
  created_at: DateTime
  updated_at: DateTime
  metadata: JSON
}
```

## Financial Data Models

### 4. Cash Flow Forecast
```
CashFlowForecast {
  id: UUID
  business_id: UUID (foreign key)
  forecast_date: Date
  forecast_type: Enum('daily', 'weekly', 'monthly')
  projected_inflow: Decimal
  projected_outflow: Decimal
  net_cash_flow: Decimal
  confidence_level: Decimal (0-1)
  created_at: DateTime
  forecast_data: JSON (detailed breakdown)
}
```

### 5. Cash Flow Health Score
```
CashFlowHealthScore {
  id: UUID
  business_id: UUID (foreign key)
  score: Integer (1-100)
  calculated_at: DateTime
  factors: JSON {
    invoice_concentration: Decimal,
    payment_history_score: Integer,
    seasonality_factor: Decimal,
    expense_volatility: Decimal,
    historical_cash_flow_score: Integer
  }
  trend: Enum('improving', 'stable', 'declining')
}
```

### 6. Transaction Models
```
Transaction {
  id: UUID
  business_id: UUID (foreign key)
  integration_connection_id: UUID (foreign key)
  transaction_id: String (external platform ID)
  transaction_type: Enum('invoice', 'payment', 'bill', 'expense', 'payroll', 'loan_payment')
  amount: Decimal
  currency: String
  date: Date
  due_date: Date
  status: Enum('pending', 'paid', 'overdue', 'cancelled')
  source_platform: String
  created_at: DateTime
  metadata: JSON
}

Invoice {
  id: UUID
  business_id: UUID (foreign key)
  customer_id: String (external platform customer ID)
  invoice_number: String
  amount: Decimal
  due_date: Date
  issue_date: Date
  status: Enum('draft', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'voided')
  paid_date: Date
  integration_connection_id: UUID (foreign key)
  external_invoice_id: String
  created_at: DateTime
  updated_at: DateTime
}

Bill {
  id: UUID
  business_id: UUID (foreign key)
  vendor_id: String (external platform vendor ID)
  bill_number: String
  amount: Decimal
  due_date: Date
  issue_date: Date
  status: Enum('draft', 'approved', 'paid', 'overdue', 'voided')
  paid_date: Date
  integration_connection_id: UUID (foreign key)
  external_bill_id: String
  created_at: DateTime
  updated_at: DateTime
}
```

## Financial Product Models

### 7. Just-in-Time Capital
```
JitCapitalAdvance {
  id: UUID
  business_id: UUID (foreign key)
  amount: Decimal
  term_days: Integer
  advance_date: Date
  repayment_date: Date
  repayment_source: UUID (transaction_id - the specific invoice)
  status: Enum('offered', 'accepted', 'funded', 'repaid', 'defaulted')
  interest_rate: Decimal
  fee_amount: Decimal
  created_at: DateTime
  funded_at: DateTime
  repaid_at: DateTime
  forecast_id: UUID (foreign key to CashFlowForecast)
  underwriting_data: JSON
}

AdvanceRepayment {
  id: UUID
  jit_capital_advance_id: UUID (foreign key)
  amount: Decimal
  repayment_date: Date
  actual_repayment_date: Date
  status: Enum('scheduled', 'completed', 'failed')
  repayment_method: String
  created_at: DateTime
}
```

### 8. Invoice Factoring
```
InvoiceFactoring {
  id: UUID
  business_id: UUID (foreign key)
  invoice_id: UUID (foreign key)
  factored_amount: Decimal
  factoring_fee: Decimal
  factoring_rate: Decimal
  factored_date: Date
  status: Enum('requested', 'approved', 'funded', 'repaid', 'cancelled')
  repayment_date: Date
  created_at: DateTime
  funded_at: DateTime
  repaid_at: DateTime
}

InvoiceFactoringPayment {
  id: UUID
  invoice_factoring_id: UUID (foreign key)
  amount: Decimal
  payment_date: Date
  status: Enum('scheduled', 'completed', 'failed')
  created_at: DateTime
}
```

## Risk and Analytics Models

### 9. Risk Assessment
```
RiskAssessment {
  id: UUID
  business_id: UUID (foreign key)
  assessment_type: Enum('credit', 'cash_flow', 'operational')
  score: Decimal
  calculated_at: DateTime
  model_version: String
  risk_factors: JSON
  assessment_data: JSON
}

RiskEvent {
  id: UUID
  business_id: UUID (foreign key)
  event_type: Enum('payment_delay', 'cash_shortfall', 'credit_risk', 'operational_risk')
  severity: Enum('low', 'medium', 'high', 'critical')
  description: Text
  triggered_at: DateTime
  resolved_at: DateTime
  resolution_status: Enum('open', 'resolved', 'monitored')
  related_data: JSON
}
```

### 10. Scenario Planning
```
Scenario {
  id: UUID
  business_id: UUID (foreign key)
  name: String
  description: Text
  scenario_type: Enum('hiring', 'investment', 'contract', 'delay')
  parameters: JSON
  created_at: DateTime
  updated_at: DateTime
}

ScenarioResult {
  id: UUID
  scenario_id: UUID (foreign key)
  forecast_id: UUID (foreign key)
  result_data: JSON
  created_at: DateTime
}
```

## Audit and Compliance Models

### 11. Audit Trail
```
AuditLog {
  id: UUID
  user_id: UUID (foreign key, nullable for system actions)
  business_id: UUID (foreign key)
  action: String
  entity_type: String
  entity_id: String
  old_values: JSON
  new_values: JSON
  ip_address: String
  user_agent: String
  timestamp: DateTime
}

ComplianceRecord {
  id: UUID
  business_id: UUID (foreign key)
  record_type: Enum('KYC', 'AML', 'financial', 'operational')
  status: Enum('pending', 'verified', 'rejected')
  verification_date: DateTime
  verified_by: UUID (foreign key to User)
  documents: JSON
  notes: Text
}
```

## Data Relationships

### Primary Relationships:
- Business has many IntegrationConnections
- Business has many Transactions
- Business has many CashFlowForecasts
- Business has many JitCapitalAdvances
- Business has many CashFlowHealthScores
- IntegrationConnection has many Transactions
- JitCapitalAdvance belongs to a specific Transaction (repayment source)
- InvoiceFactoring belongs to an Invoice

### Key Indexes:
- Business.id (primary)
- Transaction.business_id, Transaction.date (composite)
- CashFlowForecast.business_id, CashFlowForecast.forecast_date (composite)
- JitCapitalAdvance.business_id, JitCapitalAdvance.status (composite)
- IntegrationConnection.business_id, IntegrationConnection.platform (composite)

This data model supports the platform's core functionality while maintaining data integrity, security, and performance requirements.