## Subcategory Delete — Error Responses

Purpose: describe the HTTP error responses returned by the `DELETE /.../subcategories/:id` endpoint (implemented by `CategoriesService.removeSubcategory`) so the front-end can handle them cleanly.

1) 400 Bad Request — subcategory still referenced

- Status: `400`
- Body (example):

```
{
  "statusCode": 400,
  "message": "Cannot delete subcategory: 3 product(s) still reference this subcategory. Reassign or remove those products first.",
  "error": "Bad Request"
}
```

When this occurs the client should prompt the user to reassign or remove products first (or offer an action to view the affected products).

2) 404 Not Found — subcategory doesn't exist

- Status: `404`
- Body (example):

```
{
  "statusCode": 404,
  "message": "Subcategory not found",
  "error": "Not Found"
}
```

3) 500 Internal Server Error — unexpected failures

- Status: `500`
- Body: NestJS default error shape, may include `statusCode`, `message` and `error`. The service attempts to avoid P2003 by returning 400 for referenced subcategories.

Front-end handling (example JavaScript):

```js
async function deleteSubcategory(id) {
  const res = await fetch(`/api/admin/subcategories/${id}`, { method: 'DELETE' });
  let body = null;
  try { body = await res.json(); } catch {}

  if (!res.ok) {
    if (res.status === 400) {
      // Show server-provided message to the user
      alert(body?.message || 'Cannot delete subcategory: products still reference it.');
      return { ok: false, reason: 'REFERENCED', message: body?.message };
    }
    if (res.status === 404) {
      alert('Subcategory not found');
      return { ok: false, reason: 'NOT_FOUND' };
    }
    // fallback for other errors
    alert('Server error, try again later.');
    return { ok: false, reason: 'SERVER_ERROR' };
  }

  // success
  return { ok: true };
}
```

Notes:
- The service currently throws `BadRequestException` with a clear message when products reference the subcategory; NestJS will return the standard error JSON shown above. The front-end should prefer the `message` field for user-facing text.
- If you prefer a custom error envelope (e.g., `{ code: 'SUBCATEGORY_REFERENCED', message: '...' }`) we can implement a custom exception filter to standardize responses.
