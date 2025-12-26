# Admin User Management API Reference

This document lists the admin-only endpoints used to view and manage users. Include the Authorization header `Authorization: Bearer <JWT>` with an admin token for all endpoints.

Base path: /admin/users

---

## Common
- Auth: JWT required (admin role)
- Role required: ADMIN
- Path param `userId` is an integer
- Enums used: AccountStatus = ACTIVE | SUSPENDED; Role = USER | ADMIN

---

## 1) List users
- Method: GET
- Path: /admin/users
- Query parameters:
  - `search` (string) — search `email` and `full_name` (case-insensitive)
  - `status` (AccountStatus) — `ACTIVE` or `SUSPENDED`
  - `role` (Role) — `USER` or `ADMIN`
  - `startDate` / `endDate` (ISO date strings) — filter created_at range
- Response (200): JSON array of user objects
- Errors: 401 Unauthorized, 403 Forbidden

Example curl:
```
curl -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users?search=ali&status=ACTIVE&role=USER"
```

Sample response:
```
[
  {
    "id": 123,
    "full_name": "Ali Ahmed",
    "email": "ali@example.com",
    "role": "USER",
    "email_verified": false,
    "account_status": "ACTIVE",
    "created_at": "2024-03-10T12:34:56.000Z",
    "updated_at": "2024-03-15T09:10:11.000Z",
    "last_login_at": "2024-03-20T08:00:00.000Z",
    "token_version": 1
  }
]
```

---

## 2) Get user details
- Method: GET
- Path: /admin/users/:userId
- Path params: `userId` (integer)
- Response (200): single user object or `null` if not found
- Errors: 401, 403

Example curl:
```
curl -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123"
```

Sample response:
```
{
  "id": 123,
  "full_name": "Ali Ahmed",
  "email": "ali@example.com",
  "role": "USER",
  "email_verified": false,
  "account_status": "ACTIVE",
  "created_at": "2024-03-10T12:34:56.000Z",
  "updated_at": "2024-03-15T09:10:11.000Z",
  "last_login_at": "2024-03-20T08:00:00.000Z",
  "token_version": 1
}
```

---

## 3) Suspend user
- Method: PATCH
- Path: /admin/users/:userId/suspend
- Behavior: sets account_status = SUSPENDED
- Response (200): updated user object
- Errors: 401, 403

Example curl:
```
curl -X PATCH -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123/suspend"
```

Sample response:
```
{
  "id": 123,
  "account_status": "SUSPENDED",
  ...
}
```

---

## 4) Activate user
- Method: PATCH
- Path: /admin/users/:userId/activate
- Behavior: sets account_status = ACTIVE
- Response (200): updated user object
- Errors: 401, 403

Example curl:
```
curl -X PATCH -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123/activate"
```

---

## 5) Force logout (invalidate tokens)
- Method: POST
- Path: /admin/users/:userId/force-logout
- Behavior: increments `token_version` to invalidate existing JWTs
- Response (200): `{ "message": "User logged out from all devices." }`
- Errors: 401, 403

Example curl:
```
curl -X POST -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123/force-logout"
```

---

## 6) Get user orders
- Method: GET
- Path: /admin/users/:userId/orders
- Behavior: returns orders for the user; includes `items` and `status_history`
- Response (200): array of order objects

Example curl:
```
curl -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123/orders"
```

Simplified order sample:
```
[
  {
    "id": 555,
    "user_id": 123,
    "total_price": "99.99",
    "order_status": "CONFIRMED",
    "created_at": "2024-04-01T10:00:00.000Z",
    "items": [ { "id": 1, "product_id": 42, "quantity": 2, "price_at_purchase": "49.99" } ],
    "status_history": [ { "status": "PENDING", "changed_by": "SYSTEM", "changed_at": "2024-04-01T10:00:00.000Z" } ]
  }
]
```

---

## 7) Get user wishlist
- Method: GET
- Path: /admin/users/:userId/wishlist
- Behavior: returns wishlist with items and included product details
- Response (200): wishlist object with nested items

Example curl:
```
curl -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123/wishlist"
```

Sample:
```
{
  "id": 88,
  "user_id": 123,
  "created_at": "2024-02-01T00:00:00.000Z",
  "items": [ { "id": 7, "product": { "id": 42, "name_en": "Sneakers", "price": "49.99" } } ]
}
```

---

## 8) Get user cart
- Method: GET
- Path: /admin/users/:userId/cart
- Behavior: returns cart with items and included product details
- Response (200): cart object with nested items

Example curl:
```
curl -H "Authorization: Bearer $TOKEN" \
  "https://api.example.com/admin/users/123/cart"
```

Sample:
```
{
  "id": 99,
  "user_id": 123,
  "updated_at": "2024-04-10T11:00:00.000Z",
  "items": [ { "id": 3, "product": { "id": 42, "name_en": "Sneakers", "price": "49.99" }, "quantity": 1, "price_snapshot": "49.99" } ]
}
```

---

## Errors
- 401 Unauthorized — missing/invalid JWT
- 403 Forbidden — authenticated but not admin
- 400 Bad Request — invalid `userId` (non-integer)
- 404 Not Found — resource missing

---

If you want these endpoints exported as a Postman collection or provided as fetch/Axios snippets, tell me which format.
