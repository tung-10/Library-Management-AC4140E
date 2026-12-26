import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { UserContext } from './src/UserContext';
import { User } from './src/types';
import AdminScreen from './src/screens/AdminScreen';
import BookDetailScreen from './src/screens/BookDetailScreen';
import BookFormScreen from './src/screens/BookFormScreen';
import BookListScreen from './src/screens/BookListScreen';
import BorrowListScreen from './src/screens/BorrowListScreen';
import ContactScreen from './src/screens/ContactScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

const Stack = createStackNavigator();

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <NavigationContainer>
          <Stack.Navigator
            id="MainStack"
            screenOptions={{
              headerStyle: { backgroundColor: '#342723' },
              headerTintColor: '#EBD6C8',
              cardStyle: { flex: 1, backgroundColor: '#F4EDE8' },
            }}
          >
            <Stack.Screen name="BookList" component={BookListScreen} options={{ title: 'Thư Viện Số' }} />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ title: 'Chi tiết sách' }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Đăng nhập' }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Đăng ký' }} />
            <Stack.Screen name="BorrowList" component={BorrowListScreen} options={{ title: 'Phiếu mượn sách' }} />
            <Stack.Screen name="Admin" component={AdminScreen} options={{ title: 'Quản trị' }} />
            <Stack.Screen name="BookForm" component={BookFormScreen} options={{ title: 'Thông tin sách' }} />
            <Stack.Screen name="Contact" component={ContactScreen} options={{ title: 'Ý kiến & Liên hệ' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </UserContext.Provider>
  );
}
