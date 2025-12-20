## Category & Subcategory Image Usage (Frontend)

This document explains how the frontend can fetch and upload category and subcategory images after the backend was switched to object storage (S3 / MinIO). Files are stored in object storage and the DB holds metadata and the object key.

---

### Category image

- Fetch (public, can be used directly in `<img>`):

  GET /categories/:categoryId/image

  - Response: binary image data with appropriate `Content-Type` header (e.g. `image/jpeg`).
  - Example (img tag):

    ```html
    <img src="http://localhost:4455/categories/123/image" alt="Category image" />
    ```

  - Example (fetch as Blob):

    ```js
    const res = await fetch('/categories/123/image');
    if (!res.ok) throw new Error('Image not found');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    imageEl.src = url;
    ```

Upload (admin-only): presigned PUT + complete

Steps (recommended, does not route bytes through the backend):

1. Request a presigned PUT URL from the backend:

  POST /admin/categories/:categoryId/image

  Body: `{ "filename": "my.png", "mime": "image/png" }` (JSON)

  Response: `{ uploadUrl, key, expiresIn }` — use `uploadUrl` to PUT the file directly to S3/MinIO.

2. Client uploads directly to `uploadUrl`:

  ```js
  await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': mime }, body: file });
  ```

3. Notify backend the upload is complete so it can save metadata in the DB:

  POST /admin/categories/:categoryId/image/complete

  Body: `{ "key": "returned-key-from-presign", "filename": "my.png", "mime": "image/png", "size": 12345 }`

  Backend will delete previous object (if any) and update the category record to reference the new object key.

Notes:
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`; max size enforced client-side and optionally by S3 policy.
- Benefits: clients upload directly to S3/MinIO (fast, scalable) and the backend stores only metadata + object key in the DB.
- The GET endpoint (`GET /categories/:id/image`) will redirect to a short-lived presigned GET URL so the frontend can fetch or use `<img src>` (redirects are followed by browsers).

---

### Subcategory image

Subcategory image

The backend schema and storage flow support subcategory images. The endpoints are analogous to categories:

- Request presign: `POST /admin/subcategories/:subcategoryId/image` with `{ filename, mime }`.
- Upload directly to the returned `uploadUrl`.
- Complete: `POST /admin/subcategories/:subcategoryId/image/complete` with `{ key, filename, mime, size }`.
- Public fetch: `GET /subcategories/:subcategoryId/image` will redirect to a presigned GET URL.

If you need me to add these endpoints (they can be enabled now), confirm and I will implement them identically to the category flow.

---

### Product images (reference)

Binary stream endpoint (product images): GET /products/images/:imageId/raw — this will redirect to a presigned GET URL when the image is stored on object storage.

Upload (admin): presigned flow

- Request presign: `POST /admin/products/:productId/images/presign` with `{ filename, mime }` -> response `{ uploadUrl, key }`.
- Upload directly to `uploadUrl`.
- Complete: `POST /admin/products/:productId/images/complete` with `{ key, filename, mime, size, alt_text, is_primary, display_order }`.

---

### Error shapes and front-end handling

- Deleting categories/subcategories that have dependencies will return `400 Bad Request` with a descriptive `message` field explaining what is referenced. The frontend should show this `message` to the user.
- File upload errors use `400` with messages like `Only JPEG, PNG, and WebP images are allowed` or `Image size must be less than 5MB`.

---

### Summary / checklist for frontend integration

- For public display of category and subcategory images: use `<img src="/categories/:id/image">` or `<img src="/subcategories/:id/image">` — these endpoints redirect to a short-lived object-storage URL.
- For admin uploads: use presign flow endpoints described above.
- If you need subcategory images exposed publicly, request enabling `GET /subcategories/:id/image` and POST upload endpoint from backend.

If you want, I can add the subcategory GET and POST endpoints now and update this doc with exact routes; confirm and I will implement them.
