# Coupon Management System

A simple, efficient coupon management system built for e-commerce applications. This system provides APIs to create coupons with flexible eligibility rules and automatically finds the best matching coupon for users based on their profile and shopping cart.

## 🎯 Project Overview

This system implements a RESTful API service that:
- Creates and stores coupons with complex eligibility rules
- Evaluates user and cart data against coupon criteria
- Automatically selects the best coupon offering maximum discount
- Tracks coupon usage per user to enforce limits

## 🛠️ Tech Stack

- **Language**: Node.js (v18+)
- **Framework**: Express.js
- **Storage**: In-memory database (Map-based)
- **Testing**: Custom test suite using Node.js HTTP module

## 📋 Prerequisites

Before running this project, ensure you have:
- Node.js 18 or higher installed
- npm (comes with Node.js)

## 🚀 How to Run

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd coupon-management
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Server
```bash
npm start
```

The server will start on `http://localhost:3000`

For development with auto-reload:
```bash
npm run dev
```

### 4. Verify Installation
Open your browser or use curl:
```bash
curl http://localhost:3000
```

You should see a welcome message with available endpoints.

## 🧪 How to Run Tests

### Run All Tests
```bash
# In one terminal, start the server
npm start

# In another terminal, run tests
npm test
```

The test suite will automatically:
- Test coupon creation
- Test best coupon selection logic
- Validate eligibility rules
- Check edge cases

## 📡 API Endpoints

### 1. Create Coupon
**POST** `/api/coupons`

Creates a new coupon with eligibility rules.

**Request Body:**
```json
{
  "code": "WELCOME100",
  "description": "Welcome offer for new users",
  "discountType": "FLAT",
  "discountValue": 100,
  "maxDiscountAmount": null,
  "startDate": "2024-01-01T00:00:00Z",
  "endDate": "2025-12-31T23:59:59Z",
  "usageLimitPerUser": 1,
  "eligibility": {
    "allowedUserTiers": ["NEW"],
    "firstOrderOnly": true,
    "minCartValue": 500
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Coupon created successfully",
  "data": { ... }
}
```

### 2. Get All Coupons
**GET** `/api/coupons`

Retrieves all available coupons (for debugging/testing).

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [ ... ]
}
```

### 3. Find Best Coupon
**POST** `/api/coupons/best`

Finds the best applicable coupon for a user and their cart.

**Request Body:**
```json
{
  "user": {
    "userId": "u123",
    "userTier": "NEW",
    "country": "IN",
    "lifetimeSpend": 1200,
    "ordersPlaced": 2
  },
  "cart": {
    "items": [
      {
        "productId": "p1",
        "category": "electronics",
        "unitPrice": 1500,
        "quantity": 1
      }
    ]
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Best coupon found",
  "data": {
    "coupon": {
      "code": "ELECTRONICS15",
      "description": "15% off on electronics",
      ...
    },
    "discountAmount": 225,
    "finalPrice": 1275
  }
}
```

### 4. Apply Coupon
**POST** `/api/coupons/apply`

Increments usage tracking for a coupon (simulates coupon application).

**Request Body:**
```json
{
  "userId": "u123",
  "couponCode": "WELCOME100"
}
```

## 🎨 Project Structure

```
coupon-management/
├── src/
│   ├── models/
│   │   ├── Coupon.js          # Coupon validation and schema
│   │   └── Database.js         # In-memory storage + seed data
│   ├── services/
│   │   ├── CouponService.js    # Business logic for coupons
│   │   └── EligibilityService.js # Eligibility evaluation logic
│   ├── controllers/
│   │   └── CouponController.js # HTTP request handlers
│   ├── routes/
│   │   └── couponRoutes.js     # API route definitions
│   ├── middleware/
│   │   └── errorHandler.js     # Global error handling
│   └── app.js                  # Express app setup
├── tests/
│   └── coupon.test.js          # Test suite
├── package.json
├── .gitignore
└── README.md
```

## 🧩 Key Features

### Eligibility Rules Supported

**User-Based:**
- `allowedUserTiers`: Specific user tiers (NEW, REGULAR, GOLD)
- `minLifetimeSpend`: Minimum historical spending
- `minOrdersPlaced`: Minimum completed orders
- `firstOrderOnly`: Only for first-time orders
- `allowedCountries`: Geographic restrictions

**Cart-Based:**
- `minCartValue`: Minimum cart total
- `applicableCategories`: Required product categories
- `excludedCategories`: Disallowed product categories
- `minItemsCount`: Minimum number of items

### Best Coupon Selection Logic

The system selects the best coupon using this priority:
1. **Highest discount amount** - Maximum savings for the user
2. **Earliest end date** - Urgency (use coupons expiring soon)
3. **Lexicographically smaller code** - Deterministic tie-breaker

### Seed Data

The system comes with 5 pre-loaded coupons for testing:
- **WELCOME100**: ₹100 off for new users
- **GOLD20**: 20% off for Gold tier users
- **ELECTRONICS15**: 15% off on electronics
- **FASHION200**: ₹200 off on fashion items
- **REGULAR10**: 10% off for regular customers

## 🤖 AI Usage Note

This project was developed with assistance from Claude AI (Anthropic). AI was used for:

### Prompts Used:
1. **Initial Prompt**: "Help me build a coupon management system for e-commerce with Node.js and Express. I need APIs to create coupons and find the best matching coupon based on user and cart data."

2. **Structure Prompt**: "Create a clean project structure with separation of concerns - models, services, controllers, and routes."

3. **Eligibility Logic Prompt**: "Implement comprehensive eligibility checking for user tiers, spending history, cart value, product categories, and usage limits."

4. **Best Coupon Selection Prompt**: "Create a deterministic algorithm to select the best coupon with tie-breaking rules based on discount amount, end date, and coupon code."

5. **Testing Prompt**: "Generate a simple test suite that validates coupon creation, eligibility checking, and best coupon selection without external dependencies."

The AI helped with:
- System architecture and code organization
- Implementation of eligibility evaluation logic
- Best coupon selection algorithm
- Test case design
- Documentation and README structure

All code was reviewed, tested, and modified as needed to meet the specific requirements.

## 🔧 Design Decisions

### 1. Duplicate Coupon Codes
**Decision**: Reject duplicate codes with error message.  
**Rationale**: Prevents confusion and maintains data integrity.

### 2. In-Memory Storage
**Decision**: Use Map data structures for fast lookups.  
**Rationale**: No database required for assignment; easy to test and debug.

### 3. Usage Tracking
**Decision**: Track usage per user per coupon.  
**Rationale**: Enables per-user usage limits without complex queries.

### 4. Discount Calculation
**Decision**: Cap discounts at cart value; apply maxDiscountAmount for percentages.  
**Rationale**: Prevents negative final prices and controls maximum discounts.

## 📝 Testing Examples

### Test Case 1: New User Gets Welcome Coupon
```bash
curl -X POST http://localhost:3000/api/coupons/best \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "userId": "u123",
      "userTier": "NEW",
      "country": "IN",
      "lifetimeSpend": 0,
      "ordersPlaced": 0
    },
    "cart": {
      "items": [
        {
          "productId": "p1",
          "category": "electronics",
          "unitPrice": 1000,
          "quantity": 1
        }
      ]
    }
  }'
```

**Expected**: WELCOME100 coupon (₹100 off)

### Test Case 2: Gold User with High Spend
```bash
curl -X POST http://localhost:3000/api/coupons/best \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "userId": "u456",
      "userTier": "GOLD",
      "country": "IN",
      "lifetimeSpend": 15000,
      "ordersPlaced": 10
    },
    "cart": {
      "items": [
        {
          "productId": "p1",
          "category": "electronics",
          "unitPrice": 3000,
          "quantity": 1
        }
      ]
    }
  }'
```

**Expected**: GOLD20 coupon (20% off, capped at ₹500)

## 🐛 Error Handling

The system handles various error scenarios:
- Invalid coupon data (missing required fields)
- Duplicate coupon codes
- Invalid date formats
- Missing user or cart data in requests
- Invalid discount types

All errors return appropriate HTTP status codes and descriptive messages.

## 🚀 Future Enhancements

Potential improvements for production use:
- Add database integration (MongoDB, PostgreSQL)
- Implement authentication and authorization
- Add coupon deactivation/deletion APIs
- Support for coupon stacking rules
- Advanced analytics and reporting
- Rate limiting and API key management
- Webhook notifications for coupon usage

## 📄 License

ISC

## 👤 Author

Your Name

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

---

**Note**: This is a demonstration project for the Coupon Management assignment. The demo credentials mentioned in the assignment (hire-me@anshumat.org / HireMe@2025!) are not applicable to this backend-only API service.