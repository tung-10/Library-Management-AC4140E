import React, { useContext, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { sendContact } from '../api';
import { UserContext } from '../UserContext';

export default function ContactScreen() {
  const { user } = useContext(UserContext);
  const [name, setName] = useState(user ? (user.full_name || user.username) : '');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('Vui lòng nhập đầy đủ Họ tên, Email và Nội dung.');
      return;
    }

    setSending(true);
    setStatus('');
    try {
      await sendContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setStatus('Gửi ý kiến liên hệ thành công!');
      setSubject('');
      setMessage('');
    } catch (e) {
      setStatus(e.message);
    }
    setSending(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Gửi ý kiến cho thư viện</Text>
      <Text>Địa chỉ: Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội</Text>
      <Text>Giờ mở cửa: Thứ 2 – Thứ 7 (08:00 – 20:00)</Text>

      <TextInput
        style={styles.input}
        placeholder="Họ và tên *"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email *"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Tiêu đề (không bắt buộc)"
        value={subject}
        onChangeText={setSubject}
      />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Nội dung ý kiến hoặc cần hỗ trợ... *"
        value={message}
        onChangeText={setMessage}
        multiline
      />

      <TouchableOpacity
        style={[styles.btn, sending && styles.btnDisabled]}
        onPress={handleSubmit}
        disabled={sending}
      >
        <Text style={styles.btnText}>{sending ? 'Đang gửi...' : 'Gửi liên hệ'}</Text>
      </TouchableOpacity>

      {status ? <Text style={styles.status}>{status}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#342723' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5C8C3',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textArea: { height: 110, textAlignVertical: 'top' },
  btn: { backgroundColor: '#B86B4B', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  status: { textAlign: 'center', fontWeight: '600', marginTop: 6, color: '#342723' },
});
