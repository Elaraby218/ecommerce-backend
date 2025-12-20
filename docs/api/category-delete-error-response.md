## Category Delete — Error Responses

Purpose: describe the HTTP error responses returned by the `DELETE /.../categories/:id` endpoint (implemented by `CategoriesService.remove`) so the front-end can handle them cleanly.

1) 400 Bad Request — category still referenced

- Status: `400`
- Body (example):

```
{
  "statusCode": 400,
  "message": "Cannot delete category: 2 subcategory(ies) and 5 product(s) still reference this category. Reassign or remove them first.",
  "error": "Bad Request"
}
```

When this occurs the client should notify the user that the category cannot be removed because there are dependent records, and offer actions such as: reassign products/subcategories, view affected items, or delete them first.

2) 404 Not Found — category doesn't exist

- Status: `404`
- Body (example):

```
{
  "statusCode": 404,
  "message": "Category not found",
  "error": "Not Found"
}
```

3) 500 Internal Server Error — unexpected failures

- Status: `500`
- Body: NestJS default error shape, may include `statusCode`, `message` and `error`. The service attempts to avoid DB foreign-key errors by returning 400 for referenced categories.

Front-end handling (example JavaScript):

```js
async function deleteCategory(id) {
  const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
  let body = null;
  try { body = await res.json(); } catch {}

  if (!res.ok) {
    if (res.status === 400) {
      // Prefer server-provided message to explain what to do
      const message = body?.message || 'Cannot delete category: dependent items exist.';
      // Example UI flow: show dialog with message and link to view affected items
      alert(message);
      return { ok: false, reason: 'REFERENCED', message };
    }
    if (res.status === 404) {
      alert('Category not found');
      return { ok: false, reason: 'NOT_FOUND' };
    }
    alert('Server error, try again later.');
    return { ok: false, reason: 'SERVER_ERROR' };
  }

  // success
  return { ok: true };
}
```

Notes:
- The `CategoriesService.remove` method throws `BadRequestException` with a clear message when there are existing subcategories or products referencing the category; NestJS will return the standard error JSON shown above. The front-end should use the `message` field for user-facing text.
- If you want machine-friendly error codes (e.g., `{ code: 'CATEGORY_REFERENCED' }`), we can add a custom exception filter or return a structured error object from the service/controller.
