# Entity Relationship Diagram (ERD)

**How to view:**
1. Open `erd-visualizer.html` in your browser to see the graphical diagram.
2. Or use a Markdown previewer that supports Mermaid.

```mermaid
erDiagram
    USER {
        int id PK
        string email
        string full_name
        string role
        string account_status
    }
    ADDRESS {
        int id PK
        int user_id FK
        string type
        string city
        string state
        string country
        string phone
    }
    CATEGORY {
        int id PK
        string name_en
        string name_ar
        string image_url
    }
    SUBCATEGORY {
        int id PK
        int category_id FK
        string name_en
    }
    PRODUCT {
        int id PK
        string sku UK
        string name_en
        string name_ar
        decimal price
        decimal discount_price
        string brand
        int category_id FK
        int subcategory_id FK
        string status
        boolean is_deleted
    }
    INVENTORY {
        int id PK
        int product_id FK
        int stock_quantity
        int min_stock_threshold
    }
    PRODUCT_IMAGE {
        int id PK
        int product_id FK
        string url
        string alt_text
        boolean is_primary
        int display_order
    }
    PRODUCT_REVIEW {
        int id PK
        int product_id FK
        int user_id FK
        int rating
        string comment
        string status
        datetime created_at
    }
    PRODUCT_ATTRIBUTE {
        int id PK
        int product_id FK
        string name
        string value
    }
    CART {
        int id PK
        int user_id FK
    }
    CART_ITEM {
        int id PK
        int cart_id FK
        int product_id FK
        int quantity
    }
    WISHLIST {
        int id PK
        int user_id FK
    }
    WISHLIST_ITEM {
        int id PK
        int wishlist_id FK
        int product_id FK
    }
    ORDER {
        int id PK
        int user_id FK
        int address_id FK
        int coupon_id FK
        decimal total_price
        decimal discount_amount
        string payment_status
        string order_status
        datetime created_at
    }
    ORDER_ITEM {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal price_at_purchase
    }
    ORDER_STATUS_HISTORY {
        int id PK
        int order_id FK
        string status
        string changed_by
        string note
        datetime changed_at
    }
    SHIPMENT {
        int id PK
        int order_id FK
        string tracking_number
        string carrier
        string status
        datetime shipped_at
        datetime delivered_at
    }
    PAYMENT {
        int id PK
        int order_id FK
        string payment_method
        decimal amount
        string status
        string transaction_reference
    }
    COUPON {
        int id PK
        string code UK
        string discount_type
        decimal discount_value
        decimal min_order_value
        decimal max_discount
        int usage_limit
        int used_count
        datetime start_date
        datetime end_date
        boolean is_active
    }
    HOMEPAGE_ANNOUNCEMENT {
        int id PK
        string message_en
        string message_ar
        boolean is_active
    }
    HOMEPAGE_SECTION {
        int id PK
        string title_en
        string title_ar
        string type
        int display_order
        boolean is_visible
    }
    ADMIN_LOG {
        int id PK
        int admin_id FK
        string action
        string target_table
        string target_id
        datetime created_at
    }

    USER ||--o{ ADDRESS : "has"
    USER ||--o| CART : "owns"
    USER ||--o| WISHLIST : "owns"
    USER ||--o{ ORDER : "places"
    USER ||--o{ PRODUCT_REVIEW : "writes"
    USER ||--o{ ADMIN_LOG : "logs"

    CATEGORY ||--o{ SUBCATEGORY : "contains"
    CATEGORY ||--o{ PRODUCT : "categorizes"
    SUBCATEGORY ||--o{ PRODUCT : "categorizes"

    PRODUCT ||--o| INVENTORY : "tracks"
    PRODUCT ||--o{ PRODUCT_IMAGE : "displays"
    PRODUCT ||--o{ PRODUCT_REVIEW : "receives"
    PRODUCT ||--o{ PRODUCT_ATTRIBUTE : "describes"
    PRODUCT ||--o{ CART_ITEM : "in"
    PRODUCT ||--o{ WISHLIST_ITEM : "in"
    PRODUCT ||--o{ ORDER_ITEM : "in"

    CART ||--o{ CART_ITEM : "contains"
    WISHLIST ||--o{ WISHLIST_ITEM : "contains"

    ORDER ||--o{ ORDER_ITEM : "includes"
    ORDER ||--o{ ORDER_STATUS_HISTORY : "tracks"
    ORDER ||--o{ PAYMENT : "paid_via"
    ORDER ||--o| SHIPMENT : "ships_via"
    ORDER }o--o| COUPON : "applies"
    ADDRESS ||--o{ ORDER : "ships_to"
```

