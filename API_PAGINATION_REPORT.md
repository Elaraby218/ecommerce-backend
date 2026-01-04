# Product Pagination API Report

All product retrieval endpoints have been updated to support pagination. They now return a standardized response structure containing `data` (list of products) and `meta` (pagination info).

**Base Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

**Response Structure**:
```json
{
  "data": [
    { "id": 1, "name_en": "Product Name", "price": 100, ... }
  ],
  "meta": {
    "total": 150,      // Total number of items matching filters
    "page": 1,         // Current page
    "limit": 20,       // Current limit
    "totalPages": 8    // Total pages
  }
}
```

## Updated Endpoints

### 1. Public Product List
- **Endpoint**: `GET /products`
- **Supported Params**: `page`, `limit`, `category`, `subcategory`, `minPrice`, `maxPrice`, `brand`, `status`.
- **Example**: 
  `GET /products?page=2&limit=10&category=5`

### 2. Product Search
- **Endpoint**: `GET /products/search`
- **Supported Params**: `q` (required), `page`, `limit`.
- **Example**:
  `GET /products/search?q=phone&page=1`

### 3. Admin Product List
- **Endpoint**: `GET /admin/products`
- **Supported Params**: `page`, `limit`.
- **Example**:
  `GET /admin/products?page=1`

### 4. Admin Product Statistics
Returns the count of products by status.
- **Endpoint**: `GET /admin/products/stats`
- **Supported Params**: None
- **Response**:
```json
{
  "total": 100,
  "active": 90,
  "inactive": 10, 
  "retired": 5
}
```
