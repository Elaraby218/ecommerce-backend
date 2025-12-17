# Entity Relationship Diagram (ERD)

**How to view:**
1. Open `erd-visualizer.html` in your browser to see the graphical diagram.
2. Or use a Markdown previewer that supports Mermaid.

```mermaid
erDiagram
    %% USERS & AUTH
    User {
        int id PK
        string email
        string role
        string account_status
    }
    Address {
        int id PK
        int user_id FK
        string city
        string street
    }
    User ||--o{ Address : "has"
    User ||--o{ Order : "places"
    User ||--o| Cart : "owns"
    User ||--o| Wishlist : "owns"

    %% CATALOG
    Category {
        int id PK
        string name_en
    }
    Subcategory {
        int id PK
        int category_id FK
        string name_en
    }
    Product {
        int id PK
        string name_en
        decimal price
        string sku
        int category_id FK
        int subcategory_id FK
        string status
    }
    Category ||--o{ Subcategory : "contains"
    Category ||--o{ Product : "contains"
    Subcategory ||--o{ Product : "contains"
    
    %% INVENTORY
    Inventory {
        int id PK
        int product_id FK
        int stock
    }
    Product ||--o| Inventory : "has"

    %% ORDERS
    Order {
        int id PK
        int user_id FK
        decimal total
        string status
    }
    OrderItem {
        int id PK
        int order_id FK
        int product_id FK
        int qty
    }
    Order ||--o{ OrderItem : "contains"
    Product ||--o{ OrderItem : "sold_in"

    %% CART & WISHLIST
    Cart { int id PK }
    CartItem { int id PK int product_id FK int qty }
    Cart ||--o{ CartItem : "contains"
    
    Wishlist { int id PK }
    WishlistItem { int id PK int product_id FK }
    Wishlist ||--o{ WishlistItem : "contains"

    %% PAYMENTS & LOGS
    Payment { int id PK int order_id FK decimal amount }
    Order ||--o{ Payment : "transacts"

    AdminLog { int id PK int admin_id FK string action }
    User ||--o{ AdminLog : "logs"
```
