# SME Cash Flow Augmentation Platform

## Overview

The SME Cash Flow Augmentation Platform is an embedded finance solution that connects directly to a business's operational software (QuickBooks, Shopify, Gusto, Stripe, ERP systems, and CRM) to analyze future receivables, payables, and sales pipelines. It offers just-in-time, micro-capital to eliminate cash flow anxiety by making financial operations proactive, predictive, and perfectly timed.

Instead of a 6-month loan for $50,000, the platform might offer a 15-day advance of $8,000 to cover a payroll gap, automatically repaid when a specific invoice clears.

## Features

### Feature Set 1: The Predictive Core ("Brain")
1. **Dynamic Cash Flow Forecast**: Live, auto-updating forecast that integrates with operational tools
2. **Cash Flow Health Score**: Simple 1-100 score for at-a-glance liquidity stability

### Feature Set 2: The Augmentation Engine ("Muscle")
3. **Just-in-Time Capital**: Dynamic, automated credit line that activates when needed
4. **Smart Invoice Factoring**: One-click early payment for individual invoices
5. **Supplier Payment Optimization**: Automatic early payment for discount opportunities

### Feature Set 3: The Proactive Management Layer ("Nervous System")
6. **Automated Collections Assistant**: AI-driven collections system
7. **Scenario Planner**: "What-if" analysis for strategic decision-making

## Architecture

The platform follows a modular design allowing SMEs to start with a core product and expand as they see value. The system is built with:

- **Backend**: Node.js with Express.js
- **Database**: MongoDB for document storage
- **Caching**: Redis for performance optimization
- **Authentication**: JWT-based authentication
- **Integrations**: APIs for QuickBooks, Shopify, Stripe, Gusto, and other business tools
- **Frontend**: Modern web interface (separate repository)

## Installation

### Prerequisites

- Node.js 16.x or higher
- MongoDB 4.4 or higher
- Redis 6.x or higher
- PM2 process manager

### Quick Start

1. Clone the repository:
```bash
git clone https://github.com/your-organization/sme-cashflow-platform.git
cd sme-cashflow-platform
```

2. Install dependencies:
```bash
npm install
```

3. Copy and configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the application:
```bash
npm start
```

For development:
```bash
npm run dev
```

### VPS Installation

For production deployment on a VPS, follow the detailed guide in [VPS_INSTALLATION_GUIDE.md](VPS_INSTALLATION_GUIDE.md).

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=27017
DB_NAME=sme_cashflow
DB_USER=
DB_PASS=

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# API Configuration
PORT=5000
NODE_ENV=development

# Third-party API Keys (for integrations)
QUICKBOOKS_CLIENT_ID=your_quickbooks_client_id
QUICKBOOKS_CLIENT_SECRET=your_quickbooks_client_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
SHOPIFY_API_KEY=your_shopify_api_key
GUSTO_API_KEY=your_gusto_api_key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-email-password

# Encryption Keys
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Cash Flow
- `GET /api/cashflow/forecast` - Get dynamic cash flow forecast
- `GET /api/cashflow/health-score` - Get cash flow health score
- `GET /api/cashflow/transactions` - Get transaction history

### Advances
- `GET /api/advances/available` - Get available advances
- `POST /api/advances/request` - Request an advance
- `GET /api/advances/history` - Get advance history

### Integrations
- `POST /api/integrations/connect` - Connect third-party services
- `GET /api/integrations/status` - Get integration status
- `DELETE /api/integrations/disconnect` - Disconnect services

## Data Model

The platform uses the following core data models:

- **User**: Business owner information
- **Business**: Business profile and settings
- **CashFlow**: Cash flow projections and actuals
- **Advance**: Financial advance records
- **Integration**: Third-party service connections
- **HealthScore**: Cash flow health metrics
- **Transaction**: Financial transactions
- **Invoice**: Outstanding invoices
- **Payable**: Outstanding payables

## Security

The platform implements multiple security layers:

- JWT-based authentication with refresh tokens
- Input validation and sanitization
- Rate limiting to prevent abuse
- HTTPS enforcement
- SQL injection and XSS protection
- Encrypted storage of sensitive data
- Secure API keys management

## Testing

Run the test suite:

```bash
npm test
```

For continuous testing during development:

```bash
npm run test:watch
```

## Deployment

The platform is designed for deployment on cloud platforms like AWS, Google Cloud, or Azure. For VPS deployment, see the [VPS Installation Guide](VPS_INSTALLATION_GUIDE.md).

## Revenue Model

- SaaS subscription: $50/month (basic), $150/month (advanced)
- Financial product margins on capital advances
- White-label revenue opportunities

## Roadmap

1. **Phase 1**: Core cash flow forecasting and health scoring
2. **Phase 2**: Just-in-time capital features
3. **Phase 3**: Advanced automation and AI features
4. **Phase 4**: Vertical-specific solutions and white-label options

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For support, please open an issue in the GitHub repository or contact our support team at support@smecashflow.com.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## About

This platform was designed to eliminate cash flow anxiety by making financial operations proactive, predictive, and perfectly timed. It's built with modularity in mind, allowing SMEs to start with a core product and expand as they see value.