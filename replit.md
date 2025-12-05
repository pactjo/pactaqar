# PACT Investment Platform

## Overview
PACT is a full-stack property investment platform that enables fractional real estate investing through Special Purpose Vehicles (SPVs). The platform handles investor onboarding, KYC verification, property listings, contract management, payment processing, and distribution management.

## Architecture

### Tech Stack
- **Backend**: Flask (Python 3.11)
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Admin Interface**: Flask-Admin
- **Frontend**: Bootstrap 5, Jinja2 Templates
- **Payments**: Stripe Integration
- **Authentication**: Session-based with password hashing

### Key Components

#### Models (models.py)
- **User**: Investors and administrators
- **KYC**: Know Your Customer verification data
- **Property**: Investment property listings
- **SPV**: Special Purpose Vehicle for each property
- **Shareholder**: Investor shares in SPVs
- **Investment**: Investment transactions
- **Payment**: Payment records (Stripe integration)
- **Refund**: Refund processing
- **Document**: Contracts, certificates, KYC documents
- **Wallet**: Investor wallet balances
- **WalletTransaction**: Transaction history
- **Distribution**: Revenue distributions
- **Account/JournalEntry/JournalLine**: Double-entry accounting
- **ContractTemplate**: Investment contract templates

#### Main Application (main.py)
- Flask app configuration
- Route handlers for all pages
- API endpoints for admin operations
- Stripe webhook handlers
- Authentication decorators
- Flask-Admin setup

### Directory Structure
```
├── main.py              # Main Flask application
├── models.py            # SQLAlchemy database models
├── services.py          # Contract/certificate generation services
├── storage_service.py   # Object storage with presigned URLs
├── templates/           # Jinja2 HTML templates
│   ├── base.html        # Base template with navigation
│   ├── index.html       # Homepage
│   ├── login.html       # Login page
│   ├── register.html    # Registration page
│   ├── kyc_onboarding.html
│   ├── properties.html
│   ├── property_detail.html
│   ├── invest.html
│   ├── contract_review.html
│   ├── payment.html
│   ├── payment_success.html
│   ├── dashboard.html   # Investor dashboard
│   ├── portfolio.html   # Shareholdings and distributions
│   ├── wallet.html      # Wallet balance and transactions
│   ├── documents.html   # Document management
│   └── admin/
│       └── index.html   # Admin dashboard
├── static/              # CSS, JS, images
└── attached_assets/     # Specification documents
```

## User Flows

### Investor Flow
1. Register account
2. Complete KYC verification
3. Browse properties
4. Select investment tickets
5. Review and sign contract
6. Complete payment
7. Receive share certificate (when funded)
8. Receive distributions

### Admin Flow
1. Login as admin
2. Create property listings
3. Upload contract templates
4. Review KYC applications
5. Confirm payments
6. Issue SPV shares
7. Process distributions
8. Export ledger

## API Endpoints

### Property Management
- `POST /api/properties` - Create property
- `POST /api/properties/{id}/publish` - Publish property
- `POST /api/properties/{id}/start-funding` - Start funding

### Investment Management
- `POST /api/investments/{id}/confirm-payment` - Confirm payment
- `POST /api/investments/{id}/refund` - Process refund

### SPV Management
- `POST /api/spv/{id}/issue-shares` - Issue shares

### Distribution Management
- `POST /api/distributions` - Create distribution
- `POST /api/distributions/{id}/process` - Process distribution

### KYC Management
- `POST /api/kyc/{id}/approve` - Approve KYC
- `POST /api/kyc/{id}/reject` - Reject KYC

### Contract & Certificate Management
- `POST /api/contracts/{investment_id}/generate` - Generate investment contract
- `POST /api/contracts/{investment_id}/sign` - Sign contract (API endpoint)
- `POST /api/certificates/{shareholder_id}/generate` - Generate share certificate

### Document Storage
- `POST /api/storage/upload-url` - Get presigned upload URL
- `POST /api/storage/download-url` - Get presigned download URL
- `GET /api/documents/{doc_id}` - Download document

### Accounting
- `POST /api/ledger/export` - Export ledger
- `GET /api/metrics` - Get platform metrics

## Default Credentials
- **Admin Email**: admin@pact.com
- **Admin Password**: admin123456

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Flask session secret
- `STRIPE_SECRET_KEY` - Stripe API key (optional)
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret (optional)

## Running the Application
```bash
python main.py
```
Access at http://localhost:5000

## Development Notes
- All monetary values stored as Decimal for precision
- Double-entry accounting system with journal entries
- Event-sourced design for transaction logging
- Idempotent API endpoints with reference numbers
