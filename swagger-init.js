
window.onload = function() {
  // Build a system
  let url = window.location.search.match(/url=([^&]+)/);
  if (url && url.length > 1) {
    url = decodeURIComponent(url[1]);
  } else {
    url = window.location.origin;
  }
  let options = {
  "swaggerDoc": {
    "openapi": "3.0.0",
    "paths": {
      "/api": {
        "get": {
          "operationId": "AppController_getHello",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "tags": [
            "App"
          ]
        }
      },
      "/api/admin/users": {
        "get": {
          "operationId": "UsersController_findAll",
          "parameters": [
            {
              "name": "search",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "status",
              "required": false,
              "in": "query",
              "schema": {
                "enum": [
                  "ACTIVE",
                  "SUSPENDED"
                ],
                "type": "string"
              }
            },
            {
              "name": "role",
              "required": false,
              "in": "query",
              "schema": {
                "enum": [
                  "USER",
                  "ADMIN"
                ],
                "type": "string"
              }
            },
            {
              "name": "startDate",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "endDate",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "List all users with filters",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}": {
        "get": {
          "operationId": "UsersController_findOne",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get user details",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}/suspend": {
        "patch": {
          "operationId": "UsersController_suspendUser",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Suspend user",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}/activate": {
        "patch": {
          "operationId": "UsersController_activateUser",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Activate user",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}/force-logout": {
        "post": {
          "operationId": "UsersController_forceLogout",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Force logout (invalidate tokens)",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}/orders": {
        "get": {
          "operationId": "UsersController_getUserOrders",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get user orders",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}/wishlist": {
        "get": {
          "operationId": "UsersController_getUserWishlist",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get user wishlist",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/admin/users/{userId}/cart": {
        "get": {
          "operationId": "UsersController_getUserCart",
          "parameters": [
            {
              "name": "userId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get user cart",
          "tags": [
            "3. User Management (Admin Only)"
          ]
        }
      },
      "/api/auth/register": {
        "post": {
          "operationId": "AuthController_register",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/RegisterDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "summary": "Register a new user",
          "tags": [
            "1. Authentication (Public)"
          ]
        }
      },
      "/api/auth/login": {
        "post": {
          "operationId": "AuthController_login",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LoginDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Login user",
          "tags": [
            "1. Authentication (Public)"
          ]
        }
      },
      "/api/auth/logout": {
        "post": {
          "operationId": "AuthController_logout",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Logout user",
          "tags": [
            "1. Authentication (Public)"
          ]
        }
      },
      "/api/auth/refresh": {
        "post": {
          "operationId": "AuthController_refresh",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Refresh access token",
          "tags": [
            "1. Authentication (Public)"
          ]
        }
      },
      "/api/admin/auth/login": {
        "post": {
          "operationId": "AdminAuthController_login",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LoginDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Admin Login",
          "tags": [
            "2. Admin Authentication"
          ]
        }
      },
      "/api/admin/auth/logout": {
        "post": {
          "operationId": "AdminAuthController_logout",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Admin Logout",
          "tags": [
            "2. Admin Authentication"
          ]
        }
      },
      "/api/categories": {
        "get": {
          "operationId": "CategoriesController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get all categories",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/categories/{categoryId}/subcategories": {
        "get": {
          "operationId": "CategoriesController_findSubcategories",
          "parameters": [
            {
              "name": "categoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get subcategories of a category",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/categories": {
        "post": {
          "operationId": "CategoriesController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateCategoryDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create Category",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/categories/{categoryId}": {
        "patch": {
          "operationId": "CategoriesController_update",
          "parameters": [
            {
              "name": "categoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateCategoryDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Category",
          "tags": [
            "4. Category Management"
          ]
        },
        "delete": {
          "operationId": "CategoriesController_remove",
          "parameters": [
            {
              "name": "categoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete Category",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/subcategories": {
        "post": {
          "operationId": "CategoriesController_createSub",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateSubcategoryDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create Subcategory",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/subcategories/{subcategoryId}/image": {
        "post": {
          "operationId": "CategoriesController_presignUploadSubcategory",
          "parameters": [
            {
              "name": "subcategoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get presigned URL to upload subcategory image",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/subcategories/{subcategoryId}/image/complete": {
        "post": {
          "operationId": "CategoriesController_completeUploadSubcategory",
          "parameters": [
            {
              "name": "subcategoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Complete subcategory image upload (provide key/metadata)",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/subcategories/{subcategoryId}": {
        "patch": {
          "operationId": "CategoriesController_updateSub",
          "parameters": [
            {
              "name": "subcategoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Subcategory",
          "tags": [
            "4. Category Management"
          ]
        },
        "delete": {
          "operationId": "CategoriesController_removeSub",
          "parameters": [
            {
              "name": "subcategoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete Subcategory",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/categories/{categoryId}/image": {
        "post": {
          "operationId": "CategoriesController_presignUpload",
          "parameters": [
            {
              "name": "categoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get presigned URL to upload category image",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/admin/categories/{categoryId}/image/complete": {
        "post": {
          "operationId": "CategoriesController_completeUpload",
          "parameters": [
            {
              "name": "categoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Complete category image upload (provide key/metadata)",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/categories/{categoryId}/image": {
        "get": {
          "operationId": "CategoriesController_getImage",
          "parameters": [
            {
              "name": "categoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get Category Image",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/subcategories/{subcategoryId}/image": {
        "get": {
          "operationId": "CategoriesController_getSubcategoryImage",
          "parameters": [
            {
              "name": "subcategoryId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get Subcategory Image",
          "tags": [
            "4. Category Management"
          ]
        }
      },
      "/api/orders": {
        "post": {
          "operationId": "OrdersController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "addressId": {
                      "type": "number"
                    },
                    "couponCode": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create Order (Checkout)",
          "tags": [
            "9. Orders"
          ]
        },
        "get": {
          "operationId": "OrdersController_findMyOrders",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get my orders",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/orders/{orderId}": {
        "get": {
          "operationId": "OrdersController_findMyOrder",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get my order details",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/orders/{orderId}/status": {
        "get": {
          "operationId": "OrdersController_trackOrder",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Track order status",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/admin/orders": {
        "get": {
          "operationId": "OrdersController_findAllAdmin",
          "parameters": [
            {
              "name": "userId",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "status",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "paymentStatus",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "startDate",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "endDate",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "List all orders with filters",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/admin/orders/{orderId}": {
        "get": {
          "operationId": "OrdersController_findOneAdmin",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get order details (Admin)",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/admin/orders/{orderId}/history": {
        "get": {
          "operationId": "OrdersController_getHistory",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get order history",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/admin/orders/{orderId}/status": {
        "patch": {
          "operationId": "OrdersController_updateStatus",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "status": {
                      "type": "string",
                      "enum": [
                        "PENDING",
                        "CONFIRMED",
                        "SHIPPED",
                        "DELIVERED",
                        "CANCELLED",
                        "RETURNED"
                      ]
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Order Status",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/admin/orders/{orderId}/note": {
        "post": {
          "operationId": "OrdersController_addNote",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "note": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Add note to order",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/admin/orders/{orderId}/refund": {
        "post": {
          "operationId": "OrdersController_refund",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Process Refund",
          "tags": [
            "9. Orders"
          ]
        }
      },
      "/api/homepage": {
        "get": {
          "operationId": "ContentController_getHomepage",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get Homepage Content",
          "tags": [
            "12. Homepage & Content"
          ]
        }
      },
      "/api/admin/content/announcements": {
        "post": {
          "operationId": "ContentController_createAnn",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateAnnouncementDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create Announcement",
          "tags": [
            "12. Homepage & Content"
          ]
        }
      },
      "/api/admin/content/announcements/{id}": {
        "patch": {
          "operationId": "ContentController_updateAnn",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateAnnouncementDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Announcement",
          "tags": [
            "12. Homepage & Content"
          ]
        },
        "delete": {
          "operationId": "ContentController_removeAnn",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete Announcement",
          "tags": [
            "12. Homepage & Content"
          ]
        }
      },
      "/api/admin/content/sections": {
        "post": {
          "operationId": "ContentController_createSec",
          "parameters": [],
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create Homepage Section",
          "tags": [
            "12. Homepage & Content"
          ]
        }
      },
      "/api/admin/content/sections/{id}": {
        "patch": {
          "operationId": "ContentController_updateSec",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Homepage Section",
          "tags": [
            "12. Homepage & Content"
          ]
        },
        "delete": {
          "operationId": "ContentController_removeSec",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete Homepage Section",
          "tags": [
            "12. Homepage & Content"
          ]
        }
      },
      "/api/cart": {
        "get": {
          "operationId": "CartController_getCart",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get my cart",
          "tags": [
            "7. Cart Management"
          ]
        }
      },
      "/api/cart/items": {
        "post": {
          "operationId": "CartController_addItem",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "productId": {
                      "type": "number"
                    },
                    "quantity": {
                      "type": "number"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Add item to cart",
          "tags": [
            "7. Cart Management"
          ]
        }
      },
      "/api/cart/items/{itemId}": {
        "patch": {
          "operationId": "CartController_updateItem",
          "parameters": [
            {
              "name": "itemId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "quantity": {
                      "type": "number"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update item quantity",
          "tags": [
            "7. Cart Management"
          ]
        },
        "delete": {
          "operationId": "CartController_removeItem",
          "parameters": [
            {
              "name": "itemId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Remove item from cart",
          "tags": [
            "7. Cart Management"
          ]
        }
      },
      "/api/cart/clear": {
        "delete": {
          "operationId": "CartController_clearCart",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Clear cart",
          "tags": [
            "7. Cart Management"
          ]
        }
      },
      "/api/payments/initiate": {
        "post": {
          "operationId": "PaymentsController_initiate",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {
                      "type": "number"
                    },
                    "method": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Initiate Payment",
          "tags": [
            "11. Payments"
          ]
        }
      },
      "/api/payments/status/{orderId}": {
        "get": {
          "operationId": "PaymentsController_getStatus",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Check Payment Status",
          "tags": [
            "11. Payments"
          ]
        }
      },
      "/api/admin/payments": {
        "get": {
          "operationId": "PaymentsController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "List all payments",
          "tags": [
            "11. Payments"
          ]
        }
      },
      "/api/admin/payments/{paymentId}": {
        "get": {
          "operationId": "PaymentsController_findOne",
          "parameters": [
            {
              "name": "paymentId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get payment details",
          "tags": [
            "11. Payments"
          ]
        }
      },
      "/api/admin/inventory": {
        "get": {
          "operationId": "InventoryController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get all inventory",
          "tags": [
            "6. Inventory Management (Admin Only)"
          ]
        }
      },
      "/api/admin/inventory/{productId}": {
        "get": {
          "operationId": "InventoryController_findOne",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get inventory for a product",
          "tags": [
            "6. Inventory Management (Admin Only)"
          ]
        }
      },
      "/api/admin/inventory/{productId}/increase": {
        "patch": {
          "operationId": "InventoryController_increase",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "amount": {
                      "type": "number"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Increase stock",
          "tags": [
            "6. Inventory Management (Admin Only)"
          ]
        }
      },
      "/api/admin/inventory/{productId}/decrease": {
        "patch": {
          "operationId": "InventoryController_decrease",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "amount": {
                      "type": "number"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Decrease stock",
          "tags": [
            "6. Inventory Management (Admin Only)"
          ]
        }
      },
      "/api/admin/inventory/{productId}/threshold": {
        "patch": {
          "operationId": "InventoryController_updateThreshold",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "threshold": {
                      "type": "number"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update min stock threshold",
          "tags": [
            "6. Inventory Management (Admin Only)"
          ]
        }
      },
      "/api/wishlist": {
        "get": {
          "operationId": "WishlistController_getWishlist",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get my wishlist",
          "tags": [
            "8. Wishlist & Favorites"
          ]
        }
      },
      "/api/wishlist/items": {
        "post": {
          "operationId": "WishlistController_addItem",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "productId": {
                      "type": "number"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Add product to wishlist",
          "tags": [
            "8. Wishlist & Favorites"
          ]
        }
      },
      "/api/wishlist/items/{productId}": {
        "delete": {
          "operationId": "WishlistController_removeItem",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Remove product from wishlist",
          "tags": [
            "8. Wishlist & Favorites"
          ]
        }
      },
      "/api/admin/reports/dashboard": {
        "get": {
          "operationId": "ReportsController_getDashboard",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Dashboard Statistics",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/reports/sales": {
        "get": {
          "operationId": "ReportsController_getSales",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Sales Report",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/reports/orders": {
        "get": {
          "operationId": "ReportsController_getOrders",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Orders Report",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/reports/products": {
        "get": {
          "operationId": "ReportsController_getProducts",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Products Report",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/reports/users": {
        "get": {
          "operationId": "ReportsController_getUsers",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Users Report",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/reports/top-products": {
        "get": {
          "operationId": "ReportsController_getTopProducts",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Top Selling Products",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/reports/revenue-over-time": {
        "get": {
          "operationId": "ReportsController_getRevenueOverTime",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Revenue Over Time (Last 30 Days)",
          "tags": [
            "13. Reports & Analytics"
          ]
        }
      },
      "/api/admin/logs": {
        "get": {
          "operationId": "AdminLogsController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get Admin Activity Logs",
          "tags": [
            "14. Admin Logs"
          ]
        }
      },
      "/api/products": {
        "get": {
          "operationId": "ProductsController_findAll",
          "parameters": [
            {
              "name": "category",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "minPrice",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "maxPrice",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "brand",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "status",
              "required": false,
              "in": "query",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get all products with optional filters",
          "tags": [
            "5. Product Management"
          ]
        }
      },
      "/api/products/search": {
        "get": {
          "operationId": "ProductsController_search",
          "parameters": [
            {
              "name": "q",
              "required": true,
              "in": "query",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Search products",
          "tags": [
            "5. Product Management"
          ]
        }
      },
      "/api/products/{productId}": {
        "get": {
          "operationId": "ProductsController_findOne",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get product details",
          "tags": [
            "5. Product Management"
          ]
        }
      },
      "/api/admin/products": {
        "post": {
          "operationId": "ProductsController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateProductDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create Product",
          "tags": [
            "5. Product Management"
          ]
        }
      },
      "/api/admin/products/{productId}": {
        "patch": {
          "operationId": "ProductsController_update",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateProductDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Product",
          "tags": [
            "5. Product Management"
          ]
        },
        "delete": {
          "operationId": "ProductsController_remove",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete Product (Soft)",
          "tags": [
            "5. Product Management"
          ]
        }
      },
      "/api/admin/products/{productId}/status": {
        "patch": {
          "operationId": "ProductsController_updateStatus",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update Product Status",
          "tags": [
            "5. Product Management"
          ]
        }
      },
      "/api/products/{productId}/images": {
        "get": {
          "operationId": "ProductImagesController_getProductImages",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get product images",
          "tags": [
            "15. Product Images"
          ]
        }
      },
      "/api/admin/products/{productId}/images/presign": {
        "post": {
          "operationId": "ProductImagesController_presignUpload",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get presigned URL to upload product image",
          "tags": [
            "15. Product Images"
          ]
        }
      },
      "/api/admin/products/{productId}/images/complete": {
        "post": {
          "operationId": "ProductImagesController_completeUpload",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Complete product image upload (provide key/metadata)",
          "tags": [
            "15. Product Images"
          ]
        }
      },
      "/api/products/images/{imageId}/raw": {
        "get": {
          "operationId": "ProductImagesController_getImage",
          "parameters": [
            {
              "name": "imageId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get product image binary",
          "tags": [
            "15. Product Images"
          ]
        }
      },
      "/api/admin/products/images/{imageId}": {
        "patch": {
          "operationId": "ProductImagesController_updateImage",
          "parameters": [
            {
              "name": "imageId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateImageDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update image metadata",
          "tags": [
            "15. Product Images"
          ]
        },
        "delete": {
          "operationId": "ProductImagesController_deleteImage",
          "parameters": [
            {
              "name": "imageId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete product image",
          "tags": [
            "15. Product Images"
          ]
        }
      },
      "/api/admin/products/images/{imageId}/primary": {
        "patch": {
          "operationId": "ProductImagesController_setPrimaryImage",
          "parameters": [
            {
              "name": "imageId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Set as primary image",
          "tags": [
            "15. Product Images"
          ]
        }
      },
      "/api/products/{productId}/reviews": {
        "get": {
          "operationId": "ReviewsController_getProductReviews",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get approved product reviews",
          "tags": [
            "16. Reviews & Ratings"
          ]
        },
        "post": {
          "operationId": "ReviewsController_createReview",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateReviewDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create product review",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/reviews/my": {
        "get": {
          "operationId": "ReviewsController_getMyReviews",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get my reviews",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/reviews/{reviewId}": {
        "patch": {
          "operationId": "ReviewsController_updateMyReview",
          "parameters": [
            {
              "name": "reviewId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateReviewDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update my review",
          "tags": [
            "16. Reviews & Ratings"
          ]
        },
        "delete": {
          "operationId": "ReviewsController_deleteMyReview",
          "parameters": [
            {
              "name": "reviewId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete my review",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/admin/reviews": {
        "get": {
          "operationId": "ReviewsController_getAllReviews",
          "parameters": [
            {
              "name": "status",
              "required": false,
              "in": "query",
              "schema": {
                "enum": [
                  "PENDING",
                  "APPROVED",
                  "REJECTED"
                ],
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "List all reviews (Admin)",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/admin/reviews/{reviewId}/moderate": {
        "patch": {
          "operationId": "ReviewsController_moderateReview",
          "parameters": [
            {
              "name": "reviewId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ModerateReviewDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Moderate review (Admin)",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/admin/reviews/{reviewId}/approve": {
        "patch": {
          "operationId": "ReviewsController_approveReview",
          "parameters": [
            {
              "name": "reviewId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Approve review (Admin)",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/admin/reviews/{reviewId}/reject": {
        "patch": {
          "operationId": "ReviewsController_rejectReview",
          "parameters": [
            {
              "name": "reviewId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Reject review (Admin)",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/admin/reviews/{reviewId}": {
        "delete": {
          "operationId": "ReviewsController_deleteReview",
          "parameters": [
            {
              "name": "reviewId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete review (Admin)",
          "tags": [
            "16. Reviews & Ratings"
          ]
        }
      },
      "/api/orders/{orderId}/shipment": {
        "get": {
          "operationId": "ShipmentsController_getShipmentByOrder",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Track shipment for order",
          "tags": [
            "17. Shipping & Delivery"
          ]
        }
      },
      "/api/admin/orders/{orderId}/shipment": {
        "post": {
          "operationId": "ShipmentsController_createShipment",
          "parameters": [
            {
              "name": "orderId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateShipmentDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create shipment for order (Admin)",
          "tags": [
            "17. Shipping & Delivery"
          ]
        }
      },
      "/api/admin/shipments/{shipmentId}": {
        "patch": {
          "operationId": "ShipmentsController_updateShipment",
          "parameters": [
            {
              "name": "shipmentId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateShipmentDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update shipment status (Admin)",
          "tags": [
            "17. Shipping & Delivery"
          ]
        }
      },
      "/api/admin/shipments": {
        "get": {
          "operationId": "ShipmentsController_getAllShipments",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "List all shipments (Admin)",
          "tags": [
            "17. Shipping & Delivery"
          ]
        }
      },
      "/api/coupons/validate": {
        "post": {
          "operationId": "CouponsController_validateCoupon",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ValidateCouponDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Validate coupon code",
          "tags": [
            "18. Coupons & Promotions"
          ]
        }
      },
      "/api/admin/coupons": {
        "get": {
          "operationId": "CouponsController_getAllCoupons",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "List all coupons (Admin)",
          "tags": [
            "18. Coupons & Promotions"
          ]
        },
        "post": {
          "operationId": "CouponsController_createCoupon",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateCouponDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Create coupon (Admin)",
          "tags": [
            "18. Coupons & Promotions"
          ]
        }
      },
      "/api/admin/coupons/{id}": {
        "get": {
          "operationId": "CouponsController_getCoupon",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get coupon details (Admin)",
          "tags": [
            "18. Coupons & Promotions"
          ]
        },
        "patch": {
          "operationId": "CouponsController_updateCoupon",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update coupon (Admin)",
          "tags": [
            "18. Coupons & Promotions"
          ]
        },
        "delete": {
          "operationId": "CouponsController_deleteCoupon",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete coupon (Admin)",
          "tags": [
            "18. Coupons & Promotions"
          ]
        }
      },
      "/api/admin/coupons/{id}/usage": {
        "get": {
          "operationId": "CouponsController_getCouponUsage",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Get coupon usage statistics (Admin)",
          "tags": [
            "18. Coupons & Promotions"
          ]
        }
      },
      "/api/products/{productId}/attributes": {
        "get": {
          "operationId": "ProductAttributesController_getProductAttributes",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get product attributes",
          "tags": [
            "19. Product Attributes"
          ]
        }
      },
      "/api/attributes/names": {
        "get": {
          "operationId": "ProductAttributesController_getAttributeNames",
          "parameters": [],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get all attribute names (for filtering)",
          "tags": [
            "19. Product Attributes"
          ]
        }
      },
      "/api/attributes/values": {
        "get": {
          "operationId": "ProductAttributesController_getAttributeValues",
          "parameters": [
            {
              "name": "name",
              "required": true,
              "in": "query",
              "description": "Attribute name",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "summary": "Get all values for an attribute name",
          "tags": [
            "19. Product Attributes"
          ]
        }
      },
      "/api/admin/products/{productId}/attributes": {
        "post": {
          "operationId": "ProductAttributesController_createAttribute",
          "parameters": [
            {
              "name": "productId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateAttributeDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Add product attribute (Admin)",
          "tags": [
            "19. Product Attributes"
          ]
        }
      },
      "/api/admin/products/attributes/{attributeId}": {
        "patch": {
          "operationId": "ProductAttributesController_updateAttribute",
          "parameters": [
            {
              "name": "attributeId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateAttributeDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Update product attribute (Admin)",
          "tags": [
            "19. Product Attributes"
          ]
        },
        "delete": {
          "operationId": "ProductAttributesController_deleteAttribute",
          "parameters": [
            {
              "name": "attributeId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "number"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "bearer": []
            }
          ],
          "summary": "Delete product attribute (Admin)",
          "tags": [
            "19. Product Attributes"
          ]
        }
      }
    },
    "info": {
      "title": "E-commerce Backend API",
      "description": "Complete E-commerce API with 19 endpoint groups: Auth, Users, Categories, Products, Inventory, Cart, Wishlist, Orders, Payments, Content, Reports, Admin Logs, Product Images, Reviews, Shipments, Coupons, and Product Attributes",
      "version": "2.0",
      "contact": {}
    },
    "tags": [],
    "servers": [],
    "components": {
      "securitySchemes": {
        "JWT-auth": {
          "scheme": "bearer",
          "bearerFormat": "JWT",
          "type": "http",
          "name": "JWT",
          "description": "Enter JWT token",
          "in": "header"
        }
      },
      "schemas": {
        "RegisterDto": {
          "type": "object",
          "properties": {
            "email": {
              "type": "string",
              "example": "user@example.com"
            },
            "fullName": {
              "type": "string",
              "example": "John Doe"
            },
            "password": {
              "type": "string",
              "example": "password123",
              "minLength": 6
            }
          },
          "required": [
            "email",
            "fullName",
            "password"
          ]
        },
        "LoginDto": {
          "type": "object",
          "properties": {
            "email": {
              "type": "string",
              "example": "user@example.com"
            },
            "password": {
              "type": "string",
              "example": "password123"
            }
          },
          "required": [
            "email",
            "password"
          ]
        },
        "CreateCategoryDto": {
          "type": "object",
          "properties": {
            "name_en": {
              "type": "string",
              "example": "Electronics"
            },
            "name_ar": {
              "type": "string",
              "example": "إلكترونيات"
            },
            "description_en": {
              "type": "string"
            },
            "description_ar": {
              "type": "string"
            },
            "image_url": {
              "type": "string"
            },
            "display_order": {
              "type": "number",
              "default": 0
            },
            "status": {
              "type": "string",
              "enum": [
                "VISIBLE",
                "HIDDEN"
              ],
              "default": "VISIBLE"
            }
          },
          "required": [
            "name_en",
            "name_ar"
          ]
        },
        "UpdateCategoryDto": {
          "type": "object",
          "properties": {
            "name_en": {
              "type": "string",
              "example": "Electronics"
            },
            "name_ar": {
              "type": "string",
              "example": "إلكترونيات"
            },
            "description_en": {
              "type": "string"
            },
            "description_ar": {
              "type": "string"
            },
            "image_url": {
              "type": "string"
            },
            "display_order": {
              "type": "number",
              "default": 0
            },
            "status": {
              "type": "string",
              "enum": [
                "VISIBLE",
                "HIDDEN"
              ],
              "default": "VISIBLE"
            }
          }
        },
        "CreateSubcategoryDto": {
          "type": "object",
          "properties": {
            "category_id": {
              "type": "number"
            },
            "name_en": {
              "type": "string"
            },
            "name_ar": {
              "type": "string"
            },
            "status": {
              "type": "string",
              "enum": [
                "VISIBLE",
                "HIDDEN"
              ],
              "default": "VISIBLE"
            }
          },
          "required": [
            "category_id",
            "name_en",
            "name_ar"
          ]
        },
        "CreateAnnouncementDto": {
          "type": "object",
          "properties": {
            "message_en": {
              "type": "string",
              "example": "Big Sale!"
            },
            "message_ar": {
              "type": "string",
              "example": "خصم هائل!"
            },
            "is_active": {
              "type": "boolean",
              "default": true
            }
          },
          "required": [
            "message_en",
            "message_ar"
          ]
        },
        "UpdateAnnouncementDto": {
          "type": "object",
          "properties": {
            "message_en": {
              "type": "string",
              "example": "Big Sale!"
            },
            "message_ar": {
              "type": "string",
              "example": "خصم هائل!"
            },
            "is_active": {
              "type": "boolean",
              "default": true
            }
          }
        },
        "CreateProductDto": {
          "type": "object",
          "properties": {
            "name_en": {
              "type": "string"
            },
            "name_ar": {
              "type": "string"
            },
            "description_en": {
              "type": "string"
            },
            "description_ar": {
              "type": "string"
            },
            "price": {
              "type": "number",
              "example": 299.99
            },
            "discount_price": {
              "type": "number",
              "example": 249.99
            },
            "sku": {
              "type": "string"
            },
            "brand": {
              "type": "string"
            },
            "category_id": {
              "type": "number"
            },
            "subcategory_id": {
              "type": "number"
            },
            "status": {
              "type": "string",
              "enum": [
                "ACTIVE",
                "INACTIVE"
              ],
              "default": "ACTIVE"
            },
            "initial_stock": {
              "type": "number",
              "default": 0
            },
            "min_stock_threshold": {
              "type": "number",
              "default": 5
            }
          },
          "required": [
            "name_en",
            "name_ar",
            "description_en",
            "description_ar",
            "price",
            "sku",
            "category_id",
            "subcategory_id"
          ]
        },
        "UpdateProductDto": {
          "type": "object",
          "properties": {
            "name_en": {
              "type": "string"
            },
            "name_ar": {
              "type": "string"
            },
            "description_en": {
              "type": "string"
            },
            "description_ar": {
              "type": "string"
            },
            "price": {
              "type": "number",
              "example": 299.99
            },
            "discount_price": {
              "type": "number",
              "example": 249.99
            },
            "sku": {
              "type": "string"
            },
            "brand": {
              "type": "string"
            },
            "category_id": {
              "type": "number"
            },
            "subcategory_id": {
              "type": "number"
            },
            "status": {
              "type": "string",
              "enum": [
                "ACTIVE",
                "INACTIVE"
              ],
              "default": "ACTIVE"
            },
            "initial_stock": {
              "type": "number",
              "default": 0
            },
            "min_stock_threshold": {
              "type": "number",
              "default": 5
            }
          }
        },
        "UpdateImageDto": {
          "type": "object",
          "properties": {
            "alt_text": {
              "type": "string",
              "description": "Alternative text for the image"
            },
            "is_primary": {
              "type": "boolean",
              "description": "Set as primary image"
            },
            "display_order": {
              "type": "number",
              "description": "Display order"
            }
          }
        },
        "CreateReviewDto": {
          "type": "object",
          "properties": {
            "rating": {
              "type": "number",
              "description": "Rating (1-5 stars)",
              "minimum": 1,
              "maximum": 5
            },
            "comment": {
              "type": "string",
              "description": "Review comment"
            }
          },
          "required": [
            "rating"
          ]
        },
        "ModerateReviewDto": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "PENDING",
                "APPROVED",
                "REJECTED"
              ],
              "description": "Review status"
            }
          },
          "required": [
            "status"
          ]
        },
        "CreateShipmentDto": {
          "type": "object",
          "properties": {
            "tracking_number": {
              "type": "string",
              "description": "Tracking number"
            },
            "carrier": {
              "type": "string",
              "description": "Carrier name (e.g., FedEx, UPS, DHL)"
            },
            "status": {
              "type": "string",
              "enum": [
                "PENDING",
                "PICKED_UP",
                "IN_TRANSIT",
                "OUT_FOR_DELIVERY",
                "DELIVERED",
                "FAILED"
              ],
              "description": "Shipment status",
              "default": "PENDING"
            }
          },
          "required": [
            "status"
          ]
        },
        "UpdateShipmentDto": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "PENDING",
                "PICKED_UP",
                "IN_TRANSIT",
                "OUT_FOR_DELIVERY",
                "DELIVERED",
                "FAILED"
              ],
              "description": "Shipment status"
            },
            "tracking_number": {
              "type": "string",
              "description": "Tracking number"
            },
            "carrier": {
              "type": "string",
              "description": "Carrier name"
            }
          },
          "required": [
            "status"
          ]
        },
        "ValidateCouponDto": {
          "type": "object",
          "properties": {
            "code": {
              "type": "string",
              "description": "Coupon code to validate"
            },
            "order_total": {
              "type": "number",
              "description": "Order total amount"
            }
          },
          "required": [
            "code",
            "order_total"
          ]
        },
        "CreateCouponDto": {
          "type": "object",
          "properties": {
            "code": {
              "type": "string",
              "description": "Coupon code (unique)"
            },
            "discount_type": {
              "type": "string",
              "enum": [
                "PERCENTAGE",
                "FIXED_AMOUNT"
              ],
              "description": "Discount type"
            },
            "discount_value": {
              "type": "number",
              "description": "Discount value (percentage or fixed amount)"
            },
            "min_order_value": {
              "type": "number",
              "description": "Minimum order value required"
            },
            "max_discount": {
              "type": "number",
              "description": "Maximum discount amount (for percentage)"
            },
            "usage_limit": {
              "type": "number",
              "description": "Usage limit (null = unlimited)"
            },
            "start_date": {
              "type": "string",
              "description": "Start date (ISO format)"
            },
            "end_date": {
              "type": "string",
              "description": "End date (ISO format)"
            },
            "is_active": {
              "type": "boolean",
              "description": "Is active",
              "default": true
            }
          },
          "required": [
            "code",
            "discount_type",
            "discount_value",
            "start_date",
            "end_date"
          ]
        },
        "CreateAttributeDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "Attribute name (e.g., Size, Color, Material)"
            },
            "value": {
              "type": "string",
              "description": "Attribute value (e.g., Large, Red, Cotton)"
            }
          },
          "required": [
            "name",
            "value"
          ]
        }
      }
    }
  },
  "customOptions": {
    "tagsSorter": "alpha",
    "operationsSorter": "alpha",
    "docExpansion": "none",
    "filter": true
  }
};
  url = options.swaggerUrl || url
  let urls = options.swaggerUrls
  let customOptions = options.customOptions
  let spec1 = options.swaggerDoc
  let swaggerOptions = {
    spec: spec1,
    url: url,
    urls: urls,
    dom_id: '#swagger-ui',
    deepLinking: true,
    presets: [
      SwaggerUIBundle.presets.apis,
      SwaggerUIStandalonePreset
    ],
    plugins: [
      SwaggerUIBundle.plugins.DownloadUrl
    ],
    layout: "StandaloneLayout"
  }
  for (let attrname in customOptions) {
    swaggerOptions[attrname] = customOptions[attrname];
  }
  let ui = SwaggerUIBundle(swaggerOptions)

  if (customOptions.initOAuth) {
    ui.initOAuth(customOptions.initOAuth)
  }

  if (customOptions.authAction) {
    ui.authActions.authorize(customOptions.authAction)
  }
  
  window.ui = ui
}
