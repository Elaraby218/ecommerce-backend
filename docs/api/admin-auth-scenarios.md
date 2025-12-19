# Admin Authentication API Scenarios

This document outlines all possible response scenarios for the `POST /api/admin/auth/login` endpoint to assist the frontend team in handling responses correctly.

## Endpoint Details
- **URL:** `/api/admin/auth/login`
- **Method:** `POST`
- **Content-Type:** `application/json`

---

## 1. Success: Admin Login
**Scenario:** Correct credentials provided for a user with the `ADMIN` role.

- **Status Code:** `200 OK`
- **Response Body:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "full_name": "System Administrator",
    "role": "ADMIN"
  }
}
```

---

## 2. Error: Invalid Email or Password
**Scenario:** The provided email does not exist, or the password does not match.

- **Status Code:** `401 Unauthorized`
- **Response Body:**
```json
{
  "statusCode": 401,
  "timestamp": "2023-10-27T10:00:00.000Z",
  "path": "/api/admin/auth/login",
  "message": "Invalid email or password",
  "error": "Unauthorized",
  "success": false
}
```

---

## 3. Error: Account Suspended
**Scenario:** Correct credentials provided, but the admin account has an `account_status` of `SUSPENDED`.

- **Status Code:** `401 Unauthorized`
- **Response Body:**
```json
{
  "statusCode": 401,
  "timestamp": "2023-10-27T10:00:00.000Z",
  "path": "/api/admin/auth/login",
  "message": "Account is suspended. Please contact support.",
  "error": "Unauthorized",
  "success": false
}
```

---

## 4. Error: Not an Admin
**Scenario:** Correct credentials provided for a user who exists but does NOT have the `ADMIN` role (e.g., a standard `USER`).

- **Status Code:** `401 Unauthorized`
- **Response Body:**
```json
{
  "statusCode": 401,
  "timestamp": "2023-10-27T10:00:00.000Z",
  "path": "/api/admin/auth/login",
  "message": "Access denied. Admins only.",
  "error": "Unauthorized",
  "success": false
}
```

---

## 5. Error: Validation Failed
**Scenario:** The request body is missing required fields or has an invalid email format.

- **Status Code:** `400 Bad Request`
- **Response Body:**
```json
{
  "statusCode": 400,
  "timestamp": "2023-10-27T10:00:00.000Z",
  "path": "/api/admin/auth/login",
  "message": [
    "email must be an email",
    "password should not be empty"
  ],
  "error": "Bad Request",
  "success": false
}
```

---

## 6. Error: Missing/Invalid Token (Protected Routes)
**Scenario:** Accessing a protected route (like `POST /api/admin/auth/logout`) without a valid JWT or an expired one.

- **Status Code:** `401 Unauthorized`
- **Response Body:**
```json
{
  "statusCode": 401,
  "timestamp": "2023-10-27T10:00:00.000Z",
  "path": "/api/admin/auth/logout",
  "message": "Unauthorized",
  "error": "Unauthorized",
  "success": false
}
```
