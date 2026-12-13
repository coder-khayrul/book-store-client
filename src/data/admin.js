import { apiBaseUrl } from '@/data/api';
import { normalizeBook } from '@/data/books';

async function adminRequest(path, idToken, options = {}) {
  const headers = {
    Authorization: `Bearer ${idToken}`,
    ...options.headers,
  };
  if (options.body) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${apiBaseUrl}/admin${path}`, {
    cache: 'no-store',
    ...options,
    headers,
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Admin request failed (HTTP ${response.status}).`);
  }
  return result;
}

export async function checkAdminAccess(idToken) {
  const result = await adminRequest('/access', idToken);
  if (typeof result.isAdmin !== 'boolean') {
    throw new Error('The admin access API returned an invalid response.');
  }
  return result.isAdmin;
}

export async function fetchAdminOrders(idToken) {
  const result = await adminRequest('/orders', idToken);
  if (!Array.isArray(result.orders)) {
    throw new Error('The admin orders API returned an invalid response.');
  }
  return result.orders;
}

export async function fetchAdminCustomers(idToken) {
  const result = await adminRequest('/customers', idToken);
  if (!Array.isArray(result.customers)) {
    throw new Error('The admin customers API returned an invalid response.');
  }

  return result.customers.map((customer) => {
    const customerId = Number(customer.customerId);
    const orderCount = Number(customer.orderCount);
    if (
      !Number.isSafeInteger(customerId)
      || customerId < 1
      || typeof customer.name !== 'string'
      || typeof customer.email !== 'string'
      || !Number.isSafeInteger(orderCount)
      || orderCount < 0
    ) {
      throw new Error('The admin customers API returned an invalid customer.');
    }
    return {
      ...customer,
      customerId,
      phone: typeof customer.phone === 'string' ? customer.phone : '',
      address: typeof customer.address === 'string' ? customer.address : '',
      orderCount,
    };
  });
}

export async function updateAdminOrder(idToken, orderId, updates) {
  return adminRequest(`/orders/${orderId}`, idToken, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function updateAdminInventory(idToken, bookId, quantity) {
  const result = await adminRequest(`/inventory/${bookId}`, idToken, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
  const savedBookId = Number(result.bookId);
  const savedQuantity = Number(result.quantity);
  if (
    !Number.isSafeInteger(savedBookId)
    || savedBookId !== bookId
    || !Number.isSafeInteger(savedQuantity)
    || savedQuantity < 0
  ) {
    throw new Error('The admin inventory API returned an invalid stock update.');
  }
  return { bookId: savedBookId, quantity: savedQuantity };
}

export async function fetchAdminBooks(idToken) {
  const result = await adminRequest('/books', idToken);
  if (!Array.isArray(result.books)) {
    throw new Error('The admin books API returned an invalid response.');
  }

  return result.books.map((row) => {
    const book = normalizeBook(row);
    const authorId = Number(row.author_id);
    const categoryId = row.category_id === null ? null : Number(row.category_id);
    if (!Number.isSafeInteger(authorId) || authorId < 1) {
      throw new Error(`Book ${book.title} has an invalid author.`);
    }
    if (categoryId !== null && (!Number.isSafeInteger(categoryId) || categoryId < 1)) {
      throw new Error(`Book ${book.title} has an invalid category.`);
    }
    return { ...book, authorId, categoryId };
  });
}

export async function fetchAdminCategories(idToken) {
  const result = await adminRequest('/categories', idToken);
  if (!Array.isArray(result.categories)) {
    throw new Error('The admin categories API returned an invalid response.');
  }

  return result.categories.map((category) => {
    const id = Number(category.categoryId);
    const bookCount = Number(category.bookCount);
    if (
      !Number.isSafeInteger(id)
      || id < 1
      || typeof category.name !== 'string'
      || !Number.isSafeInteger(bookCount)
      || bookCount < 0
    ) {
      throw new Error('The admin categories API returned an invalid category.');
    }
    return { id, name: category.name, bookCount };
  });
}

function validateCategoryId(result) {
  const categoryId = Number(result.categoryId);
  if (!Number.isSafeInteger(categoryId) || categoryId < 1) {
    throw new Error('The admin categories API returned an invalid category ID.');
  }
  return { categoryId };
}

export async function createAdminCategory(idToken, category) {
  const result = await adminRequest('/categories', idToken, {
    method: 'POST',
    body: JSON.stringify(category),
  });
  return validateCategoryId(result);
}

export async function editAdminCategory(idToken, categoryId, category) {
  const result = await adminRequest(`/categories/${categoryId}`, idToken, {
    method: 'PATCH',
    body: JSON.stringify(category),
  });
  return validateCategoryId(result);
}

export async function deleteAdminCategory(idToken, categoryId) {
  const result = await adminRequest(`/categories/${categoryId}`, idToken, {
    method: 'DELETE',
  });
  return validateCategoryId(result);
}

export async function createAdminBook(idToken, book) {
  return adminRequest('/books', idToken, {
    method: 'POST',
    body: JSON.stringify(book),
  });
}

export async function editAdminBook(idToken, bookId, book) {
  return adminRequest(`/books/${bookId}`, idToken, {
    method: 'PATCH',
    body: JSON.stringify(book),
  });
}

export async function deleteAdminBook(idToken, bookId) {
  return adminRequest(`/books/${bookId}`, idToken, {
    method: 'DELETE',
  });
}

export async function createAdminAuthor(idToken, author) {
  const result = await adminRequest('/authors', idToken, {
    method: 'POST',
    body: JSON.stringify(author),
  });
  if (!Number.isSafeInteger(Number(result.authorId)) || Number(result.authorId) < 1) {
    throw new Error('The admin authors API returned an invalid author ID.');
  }
  return { authorId: Number(result.authorId) };
}

export async function editAdminAuthor(idToken, authorId, author) {
  const result = await adminRequest(`/authors/${authorId}`, idToken, {
    method: 'PATCH',
    body: JSON.stringify(author),
  });
  if (!Number.isSafeInteger(Number(result.authorId)) || Number(result.authorId) < 1) {
    throw new Error('The admin authors API returned an invalid author ID.');
  }
  return { authorId: Number(result.authorId) };
}

export async function deleteAdminAuthor(idToken, authorId) {
  const result = await adminRequest(`/authors/${authorId}`, idToken, {
    method: 'DELETE',
  });
  if (
    !Array.isArray(result.deletedBookIds)
    || !Number.isSafeInteger(Number(result.deletedOrderItemCount))
    || Number(result.deletedOrderItemCount) < 0
  ) {
    throw new Error('The admin authors API returned an invalid deletion result.');
  }
  const deletedBookIds = result.deletedBookIds.map(Number);
  if (deletedBookIds.some((bookId) => !Number.isSafeInteger(bookId) || bookId < 1)) {
    throw new Error('The admin authors API returned an invalid deleted book ID.');
  }
  return {
    ...result,
    deletedBookIds,
    deletedOrderItemCount: Number(result.deletedOrderItemCount),
  };
}
