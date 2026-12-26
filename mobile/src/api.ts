import { SERVER_URL } from './config';

const API_URL = SERVER_URL + '/api';

let token = '';

// Call API
async function callApi(method: string, path: string, body?: object) {
  const res = await fetch(API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  return data;
}

// Login
export async function loginUser(username: string, password: string) {
  const data = await callApi('POST', '/login', { username, password });
  token = data.token;
  return data;
}

export function logoutUser() {
  token = '';
}

export function registerUser(full_name: string, username: string, password: string) {
  return callApi('POST', '/register', { full_name, username, password });
}

// Books
export function fetchBooks(query: string) {
  return callApi('GET', '/books?q=' + encodeURIComponent(query));
}

export function fetchBookDetail(code: string) {
  return callApi('GET', '/books/' + encodeURIComponent(code));
}

export function fetchFeaturedBook() {
  return callApi('GET', '/featured');
}

export function sendComment(code: string, comment: object) {
  return callApi('POST', '/books/' + encodeURIComponent(code) + '/comments', comment);
}

export function sendContact(contact: object) {
  return callApi('POST', '/contacts', contact);
}

// Borrows
export function fetchBorrows() {
  return callApi('GET', '/borrows');
}

export function sendBorrow(borrow: object) {
  return callApi('POST', '/borrows', borrow);
}

export function acceptBorrow(id: number) {
  return callApi('PUT', '/borrows/' + id + '/accept');
}

export function rejectBorrow(id: number) {
  return callApi('PUT', '/borrows/' + id + '/reject');
}

export function deleteBorrow(id: number) {
  return callApi('DELETE', '/borrows/' + id);
}

// Admin
export function fetchAdminData() {
  return callApi('GET', '/admin');
}

export function addBook(book: object) {
  return callApi('POST', '/admin/books', book);
}

export function updateBook(id: number, book: object) {
  return callApi('PUT', '/admin/books/' + id, book);
}

export function deleteBook(id: number) {
  return callApi('DELETE', '/admin/books/' + id);
}

export function deleteComment(id: number) {
  return callApi('DELETE', '/admin/comments/' + id);
}

export function deleteContact(id: number) {
  return callApi('DELETE', '/admin/contacts/' + id);
}
