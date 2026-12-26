import React, { useContext, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { loginUser, registerUser } from '../api';
import { commonStyles } from '../commonStyles';
import { UserContext } from '../UserContext';

export default function RegisterScreen({ navigation }: any) {
  const { setUser } = useContext(UserContext);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    // Đăng nhập tự động sau khi đăng ký thành công
    try {
      await registerUser(fullName.trim(), username.trim(), password);
      const data = await loginUser(username.trim(), password);
      setUser(data.user);
      navigation.popToTop();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={commonStyles.container}>
      <View style={commonStyles.box}>
        <Text style={commonStyles.title}>Đăng ký tài khoản</Text>
        {error ? <Text style={commonStyles.message}>{error}</Text> : null}

        <Text style={commonStyles.label}>Họ và tên</Text>
        <TextInput style={commonStyles.input} placeholder="Nhập họ và tên" value={fullName} onChangeText={setFullName} />

        <Text style={commonStyles.label}>Tên đăng nhập</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="Chọn tên đăng nhập"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <Text style={commonStyles.label}>Mật khẩu</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="Tối thiểu 6 ký tự"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Text style={commonStyles.label}>Xác nhận mật khẩu</Text>
        <TextInput
          style={commonStyles.input}
          placeholder="Nhập lại mật khẩu"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <TouchableOpacity style={commonStyles.btn} onPress={handleRegister}>
          <Text style={commonStyles.btnText}>Đăng ký</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
