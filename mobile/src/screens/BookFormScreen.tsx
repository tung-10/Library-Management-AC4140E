import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity } from 'react-native';
import { addBook, updateBook } from '../api';
import { commonStyles } from '../commonStyles';
import { Book } from '../types';

// Hàm thêm sách và sửa sách
export default function BookFormScreen({ navigation, route }: any) {
  const book: Book | null = route.params.book;

  const [code, setCode] = useState(book ? book.code : '');
  const [title, setTitle] = useState(book ? book.title : '');
  const [author, setAuthor] = useState(book ? book.author : '');
  const [category, setCategory] = useState(book ? book.category : '');
  const [publisher, setPublisher] = useState(book ? book.publisher : '');
  const [year, setYear] = useState(book ? String(book.year) : '2026');
  const [quantity, setQuantity] = useState(book ? String(book.quantity) : '10');
  const [description, setDescription] = useState(book ? book.description : '');
  const [error, setError] = useState('');

  const handleSave = async () => {
    const values = { code, title, author, category, publisher, year, quantity, description };
    try {
      if (book) {
        await updateBook(book.id, values);
      } else {
        await addBook(values);
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={commonStyles.container}>
      <Text style={commonStyles.title}>{book ? 'Sửa sách' : 'Thêm sách mới'}</Text>
      {error ? <Text style={commonStyles.message}>{error}</Text> : null}

      <Text style={commonStyles.label}>Mã sách *</Text>
      <TextInput style={commonStyles.input} placeholder="VD: BOOK013" value={code} onChangeText={setCode} />

      <Text style={commonStyles.label}>Tên sách *</Text>
      <TextInput style={commonStyles.input} placeholder="Nhập tên sách" value={title} onChangeText={setTitle} />

      <Text style={commonStyles.label}>Tác giả *</Text>
      <TextInput style={commonStyles.input} placeholder="Nhập tác giả" value={author} onChangeText={setAuthor} />

      <Text style={commonStyles.label}>Thể loại *</Text>
      <TextInput style={commonStyles.input} placeholder="Nhập thể loại" value={category} onChangeText={setCategory} />

      <Text style={commonStyles.label}>Nhà xuất bản</Text>
      <TextInput style={commonStyles.input} value={publisher} onChangeText={setPublisher} />

      <Text style={commonStyles.label}>Năm xuất bản</Text>
      <TextInput style={commonStyles.input} value={year} onChangeText={setYear} keyboardType="number-pad" />

      <Text style={commonStyles.label}>Số lượng</Text>
      <TextInput style={commonStyles.input} value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />

      <Text style={commonStyles.label}>Mô tả</Text>
      <TextInput
        style={[commonStyles.input, commonStyles.textArea]}
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <TouchableOpacity style={commonStyles.btn} onPress={handleSave}>
        <Text style={commonStyles.btnText}>Lưu</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
