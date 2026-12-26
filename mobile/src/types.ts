// Kiểu dữ liệu nhận từ API

export type User = {
  id: number;
  username: string;
  full_name: string;
  role: string;
};

export type Book = {
  id: number;
  code: string;
  title: string;
  author: string;
  category: string;
  publisher: string;
  year: number;
  quantity: number;
  description: string;
  cover_image: string;
};

export type Comment = {
  id: number;
  name: string;
  email: string;
  rating: number;
  content: string;
  created_at: string;
  book_title?: string;
};

export type Contact = {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
};

export type Borrow = {
  id: number;
  book_title: string;
  username: string;
  borrower_name: string;
  borrower_email: string;
  borrow_date: string;
  borrow_days: number;
  due_date: string;
  status: string;
  note: string;
  remainingDays?: number;
};
