# ShopEase API Documentation

Complete REST API reference for the ShopEase e-commerce platform.

**Base URL:** `http://localhost:5000`

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [User Management](#user-management)
3. [Products](#products)
4. [Categories](#categories)
5. [Cart](#cart)
6. [Orders](#orders)
7. [Payments](#payments)
8. [Reviews](#reviews)
9. [Admin](#admin)

---

## 🔐 Authentication

All authenticated endpoints require cookies to be sent with requests.

### Register User

**POST** `/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "age": 25,
  "phone": "+1234567890"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

**Cookies Set:**
- `accessToken` (2 minutes)
- `refreshToken` (7 days)

---

### Login

**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful"
}
```

**Cookies Set:**
- `accessToken`
- `refreshToken`

---

### Logout

**POST** `/auth/logout`

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Cookies Cleared:**
- `accessToken`
- `refreshToken`

---

### Refresh Token

**POST** `/auth/refresh`

**Requires:** `refreshToken` cookie

**Response (200):**
```json
{
  "success": true,
  "message": "Access token refreshed successfully"
}
```

**Cookies Updated:**
- `accessToken` (new token)

---

### Request Password Reset

**POST** `/password-reset/request`

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset code has been sent to your email"
}
```

**Note:** 6-digit code is sent to the email and saved in database with 15-minute expiration.

---

### Verify Reset Code

**POST** `/password-reset/verify`

**Request Body:**
```json
{
  "email": "john@example.com",
  "code": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Code verified successfully"
}
```

**Response (400 - Invalid/Expired):**
```json
{
  "success": false,
  "message": "Invalid or expired code"
}
```

---

### Reset Password

**POST** `/password-reset/reset`

**Request Body:**
```json
{
  "email": "john@example.com",
  "code": "123456",
  "newPassword": "newpassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password has been reset successfully. You can now login with your new password"
}
```

**Note:** After successful reset, the code is deleted from the database.

---

## 👤 User Management

### Get Current User

**GET** `/user/me`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Current user fetched successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "phone": "+1234567890",
    "isBlocked": false,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Get User Profile

**GET** `/user/profile`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "User profile fetched successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "phone": "+1234567890",
    "age": 25
  }
}
```

---

### Update Profile

**PUT** `/user/profile`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "+1987654321",
  "age": 26
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User profile updated successfully",
  "user": { /* updated user object */ }
}
```

---

### Get User Addresses

**GET** `/user/addresses`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Addresses fetched successfully",
  "addresses": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "line1": "123 Main St",
      "line2": "Apt 4B",
      "city": "New York",
      "state": "NY",
      "postalCode": "10001"
    }
  ]
}
```

---

### Add Address

**POST** `/user/addresses`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "line1": "123 Main St",
  "line2": "Apt 4B",
  "city": "New York",
  "state": "NY",
  "postalCode": "10001"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Address added successfully",
  "address": { /* address object */ }
}
```

---

### Update Address

**PUT** `/user/addresses/:id`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "line1": "456 Oak Ave",
  "city": "Boston",
  "state": "MA",
  "postalCode": "02101"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Address updated successfully",
  "address": { /* updated address */ }
}
```

---

### Delete Address

**DELETE** `/user/addresses/:id`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Address deleted successfully"
}
```

---

## 🛍️ Products

### Get All Products

**GET** `/product`

**Query Parameters:**
- `category` (optional) - Filter by category name
- `search` (optional) - Search in title/description
- `limit` (optional) - Limit results (default: all)
- `minPrice` (optional) - Minimum price
- `maxPrice` (optional) - Maximum price

**Example:** `/product?category=Electronics&limit=10`

**Response (200):**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "iPhone 15 Pro Max",
      "description": "Latest iPhone with advanced features",
      "price": 1199,
      "salePrice": 1099,
      "category": ["Electronics", "Smartphones"],
      "categoryId": ["..."],
      "sku": "IPH-15-PM-256",
      "brand": "Apple",
      "images": ["url1", "url2"],
      "stock": 50,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

### Get Product by ID

**GET** `/product/:id`

**Response (200):**
```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "iPhone 15 Pro Max",
    "description": "Latest iPhone...",
    "price": 1199,
    "salePrice": 1099,
    "category": ["Electronics", "Smartphones"],
    "brand": "Apple",
    "images": ["url1", "url2"],
    "stock": 50
  }
}
```

---

### Create Product (Admin Only)

**POST** `/product`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "title": "New Product",
  "description": "Product description",
  "price": 999,
  "salePrice": 899,
  "category": ["Electronics"],
  "categoryId": ["507f1f77bcf86cd799439011"],
  "sku": "PROD-001",
  "brand": "BrandName",
  "images": ["url1", "url2"],
  "stock": 100
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully"
}
```

---

### Update Product (Admin Only)

**PUT** `/product/:id`

**Headers:** `Cookie: accessToken=...`

**Request Body:** Same as create product

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": { /* updated product */ }
}
```

---

### Delete Product (Admin Only)

**DELETE** `/product/:id`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## 📁 Categories

### Get All Categories

**GET** `/category`

**Response (200):**
```json
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Electronics",
      "parentId": null
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Smartphones",
      "parentId": "507f1f77bcf86cd799439011"
    }
  ]
}
```

---

### Create Category (Admin Only)

**POST** `/category`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "name": "Books",
  "parent": "Education"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Category created successfully"
}
```

---

### Update Category (Admin Only)

**PUT** `/category/:id`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "name": "Updated Category Name"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Category updated successfully"
}
```

---

### Delete Category (Admin Only)

**DELETE** `/category/:id`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

---

## 🛒 Cart

### Get Cart

**GET** `/cart`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Cart retrieved successfully",
  "data": {
    "items": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "quantity": 2,
        "product": {
          "_id": "507f1f77bcf86cd799439012",
          "title": "iPhone 15 Pro",
          "price": 1199,
          "salePrice": 1099,
          "images": ["url"],
          "brand": "Apple"
        }
      }
    ]
  }
}
```

---

### Add to Cart

**POST** `/cart/add`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "productId": "507f1f77bcf86cd799439011",
  "quantity": 2
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Item added to cart successfully"
}
```

---

### Update Item Quantity

**PUT** `/cart/update/:itemId`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "quantity": 5
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Item quantity updated successfully"
}
```

---

### Remove from Cart

**DELETE** `/cart/remove/:itemId`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Item removed from cart successfully"
}
```

---

### Clear Cart

**DELETE** `/cart/clear`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Cart cleared successfully"
}
```

---

## 📦 Orders

### Create Order

**POST** `/order`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "shippingAddress": {
    "line1": "123 Main St",
    "line2": "Apt 4B",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "items": [
      {
        "productId": "...",
        "title": "iPhone 15 Pro",
        "quantity": 2,
        "price": 1099
      }
    ],
    "totalAmount": 2198,
    "status": "pending",
    "shippingAddress": { /* address */ },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Get Order by ID

**GET** `/order/:id`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "items": [ /* order items */ ],
    "totalAmount": 2198,
    "status": "processing",
    "shippingAddress": { /* address */ }
  }
}
```

---

### Get User Orders

**GET** `/order/user/:userId`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "totalAmount": 2198,
      "status": "delivered",
      "createdAt": "2024-01-10T10:30:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "totalAmount": 599,
      "status": "shipped",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

### Update Order Status (Admin Only)

**PUT** `/order/:id/status`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Valid Status Values:**
- `pending`
- `processing`
- `shipped`
- `delivered`
- `cancelled`

**Response (200):**
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "data": { /* updated order */ }
}
```

---

## 💳 Payments

### Create Payment

**POST** `/payment`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "amount": 2198,
  "provider": "stripe",
  "transactionId": "txn_123456789"
}
```

**Valid Providers:**
- `stripe`
- `paypal`
- `razorpay`
- `paytm`
- `cash`

**Response (201):**
```json
{
  "success": true,
  "message": "Payment created successfully"
}
```

---

### Get Payment by ID

**GET** `/payment/:id`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Payment retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "...",
    "orderId": "...",
    "amount": 2198,
    "provider": "stripe",
    "status": "completed",
    "transactionId": "txn_123456789"
  }
}
```

---

### Get User Payments

**GET** `/payment/user/:userId`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Payments retrieved successfully",
  "data": [ /* array of payments */ ]
}
```

---

### Update Payment Status (Admin Only)

**PUT** `/payment/:id/status`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "status": "completed"
}
```

**Valid Status Values:**
- `pending`
- `completed`
- `failed`
- `refunded`

**Response (200):**
```json
{
  "success": true,
  "message": "Payment verified and order updated successfully"
}
```

---

## ⭐ Reviews

### Add Review

**POST** `/review/:productId`

**Headers:** `Cookie: accessToken=...`

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Excellent product! Highly recommended."
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Review added successfully"
}
```

---

### Get Product Reviews

**GET** `/review/product/:productId`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Reviews fetched successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "productId": "507f1f77bcf86cd799439012",
      "userId": {
        "_id": "...",
        "name": "John Doe"
      },
      "rating": 5,
      "comment": "Excellent product!",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

### Delete Review (Admin Only)

**DELETE** `/review/:id`

**Headers:** `Cookie: accessToken=...`

**Response (200):**
```json
{
  "success": true,
  "message": "Review deleted successfully"
}
```

---

## 👨‍💼 Admin

### Get All Users

**GET** `/admin/users`

**Headers:** `Cookie: accessToken=...` (Admin only)

**Response (200):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "isBlocked": false,
      "createdAt": "2024-01-10T10:30:00.000Z"
    }
  ]
}
```

---

### Get All Orders

**GET** `/admin/orders`

**Headers:** `Cookie: accessToken=...` (Admin only)

**Response (200):**
```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "data": [ /* array of all orders */ ]
}
```

---

### Block User

**POST** `/admin/users/:id/block`

**Headers:** `Cookie: accessToken=...` (Admin only)

**Request Body:**
```json
{
  "reason": "Suspicious activity detected"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User blocked successfully"
}
```

---

### Unblock User

**POST** `/admin/users/:id/unblock`

**Headers:** `Cookie: accessToken=...` (Admin only)

**Response (200):**
```json
{
  "success": true,
  "message": "User unblocked successfully"
}
```

---

### Update Order Status

**PUT** `/admin/orders/:id/status`

**Headers:** `Cookie: accessToken=...` (Admin only)

**Request Body:**
```json
{
  "status": "delivered"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Order status updated successfully"
}
```

---

## ❌ Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (not logged in) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## 🔒 Authentication Flow

1. **Login/Register** → Receive cookies
2. **Make authenticated requests** → Cookies sent automatically
3. **Token expires** → Frontend auto-refreshes via `/auth/refresh`
4. **Logout** → Cookies cleared

---

## 📝 Notes

- All authenticated endpoints require `Cookie` header with `accessToken`
- Access tokens expire after 2 minutes
- Refresh tokens expire after 7 days
- Admin endpoints require `role: 'admin'`
- Timestamps are in ISO 8601 format
- All prices are in USD cents or dollars (check your implementation)

---

**API Version:** 1.0.0  
**Last Updated:** January 2024
