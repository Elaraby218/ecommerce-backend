# Homepage Management Modules - Complete Documentation

## 📚 Documentation Index

This folder contains complete documentation for all homepage management modules in the e-commerce backend system. Each file provides detailed information about endpoints, data structures, integration steps, and best practices.

---

## 📋 Module List (In Order)

### 1. [Featured Categories](./1-featured-categories.md)
- **Purpose**: Showcase exactly 5 categories on homepage
- **Key Features**: Fixed slots (1-5), display order, category links
- **Public Endpoint**: `GET /featured-categories`
- **Admin Endpoints**: Create, update, delete, manage slots

---

### 2. [Featured Products](./2-featured-products.md)
- **Purpose**: Showcase exactly 8 products on homepage
- **Key Features**: Fixed slots (1-8), display order, product details
- **Public Endpoint**: `GET /featured-products`
- **Admin Endpoints**: Create, update, delete, manage slots

---

### 3. [Flash Sale](./3-flash-sale.md)
- **Purpose**: Time-limited promotional sales with countdown timers
- **Key Features**: Start/end times, discount percentage, banner images
- **Public Endpoints**: `GET /flash-sales`, `GET /flash-sales/active`
- **Admin Endpoints**: Create, update, delete, image upload

---

### 4. [Hero Section](./4-hero-section.md)
- **Purpose**: Main homepage banners with titles and descriptions
- **Key Features**: Large images, bilingual text overlays, visibility control
- **Public Endpoint**: `GET /hero-sections`
- **Admin Endpoints**: Create, update, delete, image upload

---

### 5. [Product Kits](./5-product-kits.md)
- **Purpose**: Create product bundles with special pricing
- **Key Features**: 1-5 products per kit, bundle pricing, quantities
- **Public Endpoint**: `GET /product-kits`
- **Admin Endpoints**: Create, update, delete, manage products, image upload

---

### 6. [Brands](./6-brands.md)
- **Purpose**: Showcase brand logos for navigation and trust
- **Key Features**: Brand logos, website links, display order
- **Public Endpoint**: `GET /brands`
- **Admin Endpoints**: Create, update, delete, logo upload

---

### 7. [Category Banners](./7-category-banners.md)
- **Purpose**: Custom banners for category pages
- **Key Features**: One banner per category, bilingual titles, visibility
- **Public Endpoints**: `GET /category-banners`, `GET /category-banners/category/:id`
- **Admin Endpoints**: Create, update, delete, image upload

---

### 8. [Content Management](./8-content-sections-announcements.md)
- **Purpose**: Announcements and flexible homepage sections
- **Key Features**: 
  - **Announcements**: Site-wide messages
  - **Sections**: Content blocks with up to 3 images each
- **Public Endpoint**: `GET /homepage` (combined announcements + sections)
- **Admin Endpoints**: Manage announcements and sections separately

---

## 🎯 Quick Reference

### **Authentication**
All admin endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

### **Image Upload Flow** (Used by most modules)
1. Request presigned URL: `POST /admin/{module}/:id/image`
2. Upload file to S3 using presigned URL (PUT request)
3. Complete upload: `POST /admin/{module}/:id/image/complete`

### **Allowed Image Types**
- `image/jpeg`
- `image/png`
- `image/webp`

### **Common Fields Across Modules**
- `is_visible` / `is_active`: Control public visibility
- `display_order`: Control sorting/positioning
- Bilingual fields: `*_en` and `*_ar`

---

## 📊 Module Comparison

| Module | Quantity Limit | Image Upload | Display Order | Bilingual |
|--------|----------------|--------------|---------------|-----------|
| Featured Categories | Exactly 5 | No (uses category images) | Yes (1-5) | Category names |
| Featured Products | Exactly 8 | No (uses product images) | Yes (1-8) | Product names |
| Flash Sale | Unlimited | Yes (1 per sale) | No | No |
| Hero Section | Unlimited | Yes (1 per section) | No | Yes |
| Product Kits | Unlimited | Yes (1 per kit) | No | Yes |
| Brands | Unlimited | Yes (1 logo per brand) | Yes | No |
| Category Banners | 1 per category | Yes (1 per banner) | No | Yes |
| Announcements | Unlimited | No | No | Yes |
| Homepage Sections | Unlimited | Yes (3 per section) | Yes | Yes |

---

## 🔄 Integration Order for Frontend

### **Step 1: Homepage Data Fetching**
```javascript
// Fetch all homepage data in one call
const homepageData = await fetch('/api/homepage');

// Result includes:
// - announcements (active only)
// - sections (visible only, with images)
```

### **Step 2: Individual Module Data**
```javascript
// Fetch individual modules as needed
const featuredCategories = await fetch('/api/featured-categories');
const featuredProducts = await fetch('/api/featured-products');
const flashSales = await fetch('/api/flash-sales/active');
const heroSections = await fetch('/api/hero-sections');
const productKits = await fetch('/api/product-kits');
const brands = await fetch('/api/brands');
```

### **Step 3: Admin Dashboard**
Each module has separate admin pages with full CRUD operations.

---

## 🎨 Recommended Homepage Layout

```
┌─────────────────────────────────────┐
│   Announcement Bar (rotating)       │ ← Content: Announcements
├─────────────────────────────────────┤
│   Hero Section (carousel)           │ ← Hero Section
│   Large banners with text           │
├─────────────────────────────────────┤
│   Flash Sale Banner (if active)     │ ← Flash Sale
│   With countdown timer              │
├─────────────────────────────────────┤
│   Featured Categories (5 items)     │ ← Featured Categories
│   Grid layout                       │
├─────────────────────────────────────┤
│   Featured Products (8 items)       │ ← Featured Products
│   Product cards with prices         │
├─────────────────────────────────────┤
│   Homepage Section 1                │ ← Content: Sections
│   Custom content block              │
├─────────────────────────────────────┤
│   Product Kits (bundles)            │ ← Product Kits
│   Special pricing displays          │
├─────────────────────────────────────┤
│   Homepage Section 2                │ ← Content: Sections
│   Custom content block              │
├─────────────────────────────────────┤
│   Brands (logos grid)               │ ← Brands
│   Trust indicators                  │
├─────────────────────────────────────┤
│   Footer                            │
└─────────────────────────────────────┘
```

**Note**: Category Banners appear on individual category pages, not the homepage.

---

## 💡 Best Practices Summary

### **Content Management**
1. Update homepage content regularly (weekly/bi-weekly)
2. Test all changes on staging before production
3. Optimize all images for web (WebP format preferred)
4. Maintain bilingual content quality
5. Monitor analytics for each module

### **Performance**
1. Lazy load images below the fold
2. Use CDN for image delivery
3. Implement caching strategies
4. Optimize mobile performance
5. Monitor page load times

### **Design Consistency**
1. Use consistent spacing between modules
2. Maintain brand colors and fonts
3. Ensure responsive design across all modules
4. Test on multiple devices and browsers
5. Follow accessibility guidelines

### **Admin Workflow**
1. Plan homepage layout before creating content
2. Prepare images at correct dimensions
3. Write compelling bilingual copy
4. Preview changes before publishing
5. Schedule content updates in advance

---

## 🔒 Security Considerations

1. **Admin Access**: All admin endpoints require JWT authentication
2. **Role-Based**: Admin role required for content management
3. **Image Upload**: Presigned URLs expire in 5 minutes
4. **File Validation**: Only allow specified image formats
5. **Input Sanitization**: Validate all user inputs
6. **Rate Limiting**: Implement on public endpoints
7. **CORS**: Configure properly for frontend domain

---

## 📈 Analytics & Monitoring

### **Key Metrics to Track**
1. Homepage bounce rate
2. Time on homepage
3. Click-through rates per module
4. Conversion rates by traffic source
5. Most clicked featured products/categories
6. Flash sale effectiveness
7. Mobile vs desktop engagement
8. Section performance comparison

### **A/B Testing Opportunities**
1. Different hero section designs
2. Product/category placement variations
3. Flash sale timing and duration
4. Bundle pricing strategies
5. Announcement messaging
6. Brand logo arrangements

---

## 🛠️ Development Tips

### **Local Development**
1. Use environment variables for API URLs
2. Implement proper error handling
3. Add loading states for all API calls
4. Use TypeScript for type safety
5. Implement proper logging

### **Testing**
1. Unit tests for API integration
2. E2E tests for critical flows
3. Visual regression testing
4. Mobile responsive testing
5. Performance testing

### **Deployment**
1. Use CI/CD pipelines
2. Implement staging environment
3. Database migrations for schema changes
4. Monitor error rates post-deployment
5. Have rollback plan ready

---

## 📞 Support & Maintenance

### **Common Issues**
1. **Images not loading**: Check presigned URL expiry
2. **Missing content**: Verify visibility flags
3. **Ordering issues**: Check display_order values
4. **Bilingual problems**: Ensure both EN/AR fields populated
5. **Upload failures**: Validate image formats and sizes

### **Regular Maintenance**
1. Clean up unused images from S3
2. Archive old announcements
3. Review and update flash sales
4. Rotate featured products/categories
5. Update seasonal content

---

## 📚 Additional Resources

- **API Documentation**: Swagger UI available at `/api-docs`
- **Database Schema**: See `prisma/schema.prisma`
- **Image Storage**: AWS S3 configuration in `.env`
- **Authentication**: JWT strategy in `src/auth/`

---

## 🎉 Getting Started

1. Read each module documentation in order
2. Set up admin authentication
3. Create test content for each module
4. Build frontend components for each module
5. Test integration thoroughly
6. Deploy to staging
7. Get stakeholder approval
8. Deploy to production

---

**Last Updated**: January 6, 2026
**Version**: 1.0
**Backend Framework**: NestJS
**Database**: PostgreSQL with Prisma ORM
**Storage**: AWS S3
