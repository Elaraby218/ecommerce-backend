# Category & Subcategory Image Upload / Retrieval — Frontend Guide

## Summary

This document describes how the frontend should interact with the backend endpoints to upload and display category and subcategory images. The backend uses a presigned-object-storage flow (preferred) and also supports local file fallback.

## Endpoints

- Presign (category): POST /admin/categories/:categoryId/image
- Complete (category): POST /admin/categories/:categoryId/image/complete
- Get (category): GET /categories/:categoryId/image

- Presign (subcategory): POST /admin/subcategories/:subcategoryId/image
- Complete (subcategory): POST /admin/subcategories/:subcategoryId/image/complete
- Get (subcategory): GET /subcategories/:subcategoryId/image

Notes:
- All `/admin/*` endpoints require `Authorization: Bearer <JWT>` with an admin role.
- Presigned responses include `{ uploadUrl, key, expiresIn }`. `key` is stored in DB by the `complete` call.

---

## Upload flow (frontend)

1. Request a presigned PUT URL from the backend.
2. PUT the file directly to the storage using the presigned `uploadUrl`.
3. Notify backend that upload is complete with `{ key, filename, mime, size }` so it can save metadata to the database.

### Example (vanilla JS)

```javascript
async function presignCategoryUpload(categoryId, file, token) {
  const res = await fetch(`/admin/categories/${categoryId}/image`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ filename: file.name, mime: file.type })
  });
  if (!res.ok) throw new Error('Presign failed');
  return res.json(); // { uploadUrl, key, expiresIn }
}

async function putToStorage(uploadUrl, file) {
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file
  });
  if (!res.ok) throw new Error('Upload to storage failed');
}

async function completeCategoryUpload(categoryId, key, file, token) {
  const body = { key, filename: file.name, mime: file.type, size: file.size };
  const res = await fetch(`/admin/categories/${categoryId}/image/complete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error('Complete upload failed');
  return res.json();
}

// Combined helper
async function uploadCategoryImage(categoryId, file, token) {
  const { uploadUrl, key } = await presignCategoryUpload(categoryId, file, token);
  await putToStorage(uploadUrl, file);
  return completeCategoryUpload(categoryId, key, file, token);
}
```

Use the same pattern for subcategories by replacing `categories` with `subcategories` in the paths.

---

## Viewing images (public frontend)

Simplest approach: use the backend GET endpoint directly in image tags:

```html
<img src="/categories/123/image" alt="Category image">
<img src="/subcategories/45/image" alt="Subcategory image">
```

Behavior of the backend `GET` endpoints:
- If the image is stored in object storage (DB `image_url` contains a storage key), the backend returns a presigned GET URL and responds with a redirect to it. The browser will follow the redirect and fetch the image.
- If the image is stored locally (DB `image_url` starts with `/uploads/`), the backend reads the file and returns the bytes with the correct `Content-Type` header.

Both cases work with the `<img>` tag.

### Programmatic fetch (to obtain final storage URL or blob)

```javascript
async function getCategoryImageUrl(categoryId) {
  const res = await fetch(`/categories/${categoryId}/image`);
  if (!res.ok) throw new Error('Image fetch failed');
  // If backend redirected to storage, res.url is final URL (browser follows redirects)
  return res.url;
}

// If backend returned bytes instead of redirect:
const res = await fetch(`/categories/${categoryId}/image`);
const blob = await res.blob();
const objectUrl = URL.createObjectURL(blob);
imgElem.src = objectUrl;
```

---

## CORS & Storage setup

- Presigned PUTs are performed by the browser directly to the storage provider. Ensure your storage CORS policy allows `PUT` and `GET` from your frontend origin.
- The frontend must set `Content-Type` on the PUT request to match the MIME used when requesting the presign.
- Presigned URLs are short-lived (backend returns `expiresIn`), so upload must finish within that window.

---

## Authentication & Security

- Only send admin endpoints from a trusted admin UI and include `Authorization: Bearer <token>`.
- Do not expose long-lived storage credentials to the client; only use presigned URLs.
- Backend validates MIME types (allowed: `image/jpeg`, `image/png`, `image/webp`)—handle 400 responses gracefully.

---

## Error handling and edge cases

- Handle 400 (invalid MIME or payload), 401/403 (auth), and 404 (resource not found).
- If PUT to storage fails, re-request a new presign and retry.
- For migrations where some `image_url` values are local paths, the backend already supports both storage modes.

---

## Checklist for frontend developers

- [ ] Obtain admin JWT via login flow.
- [ ] Implement presign → PUT → complete flow for uploads.
- [ ] Add UI for progress, errors, and retry.
- [ ] Confirm storage CORS allows PUT and GET.
- [ ] Use `<img src="/categories/:id/image">` for simple display.

---

## Optional: Basic React component (upload + preview)

```jsx
import React, { useState } from 'react';

export default function CategoryImageUploader({ categoryId, token }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState('idle');

  async function handleUpload() {
    if (!file) return;
    setStatus('presigning');
    try {
      const { uploadUrl, key } = await presignCategoryUpload(categoryId, file, token);
      setStatus('uploading');
      await putToStorage(uploadUrl, file);
      setStatus('completing');
      await completeCategoryUpload(categoryId, key, file, token);
      setStatus('done');
      setPreview(`/categories/${categoryId}/image`);
    } catch (err) {
      setStatus('error');
      console.error(err);
    }
  }

  return (
    <div>
      <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
      <button onClick={handleUpload}>Upload</button>
      {preview && <img src={preview} alt="preview" style={{ width: 200 }} />}
      <div>{status}</div>
    </div>
  );
}
```

---

## Where this maps to code in the backend

- Controller: `src/categories/categories.controller.ts` (presign, complete, get endpoints)
- Service: `src/categories/categories.service.ts` (calls `s3` helpers, updates DB)
- Storage helper: `src/storage/s3.service.ts` (provides `getPresignedPut`, `getPresignedGet`, `deleteObject`)

---

If you want, I can also:
- generate a ready-to-drop React component with upload progress and error states, or
- produce a minimal static HTML + vanilla JS demo that calls the real endpoints in this repo.
