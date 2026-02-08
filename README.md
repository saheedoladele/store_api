# Store Management System - Backend API

Backend API for the Store Management System built with Node.js, Express, TypeScript, TypeORM, and PostgreSQL.

## Features

- 🔐 JWT-based authentication
- 🏢 Multi-tenant architecture
- 📦 Inventory management (Products, Categories, Variants)
- 🛒 Point of Sale (POS) system
- 👥 Customer management
- 👔 Staff management
- 📊 Reports and analytics
- 🔒 Role-based access control

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: TypeORM
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: class-validator, class-transformer

## Project Structure

```
backend/
├── src/
│   ├── config/          # Database and app configuration
│   ├── entities/        # TypeORM entities (database models)
│   ├── middleware/      # Express middleware (auth, error handling)
│   ├── modules/         # Feature modules
│   │   ├── auth/        # Authentication module
│   │   ├── inventory/   # Products and categories
│   │   ├── pos/         # Sales and transactions
│   │   ├── customers/   # Customer management
│   │   ├── staff/       # Staff management
│   │   └── reports/     # Reports and analytics
│   ├── routes/          # Route definitions
│   ├── utils/           # Utility functions
│   └── server.ts        # Application entry point
├── package.json
├── tsconfig.json
└── .env.example
```

## Installation

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_NAME=store_management
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:8080
   ```

3. **Set up PostgreSQL database:**
   ```sql
   CREATE DATABASE store_management;
   ```

4. **Run the application:**
   ```bash
   # Development mode
   npm run dev

   # Production build
   npm run build
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user and tenant
- `POST /api/auth/login` - Login user

### Inventory
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/low-stock` - Get low stock products
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Point of Sale
- `POST /api/sales` - Create new sale
- `GET /api/sales` - Get all sales
- `GET /api/sales/:id` - Get sale by ID

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Staff
- `GET /api/staff` - Get all staff
- `GET /api/staff/:id` - Get staff by ID
- `POST /api/staff` - Create staff member
- `PUT /api/staff/:id` - Update staff member
- `DELETE /api/staff/:id` - Delete staff member

### Reports
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/sales` - Get sales report
- `GET /api/top-products` - Get top selling products

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Database Schema

The application uses the following main entities:
- **Tenants** - Multi-tenant support
- **Users** - System users with roles
- **Products** - Inventory items
- **Categories** - Product categories
- **ProductVariants** - Product variations
- **Customers** - Customer records
- **Staff** - Staff members
- **Sales** - Sales transactions
- **SaleItems** - Individual sale line items
- **StockMovements** - Inventory tracking

## Development

### Running in Development Mode
```bash
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

### TypeORM Migrations

```bash
# Generate migration
npm run migration:generate -- -n MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Error Handling

The API uses a centralized error handling middleware. Errors are returned in the following format:

```json
{
  "success": false,
  "error": {
    "message": "Error message here"
  }
}
```

## Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- CORS enabled for frontend origin
- Helmet.js for security headers
- Input validation using class-validator

## License

ISC
