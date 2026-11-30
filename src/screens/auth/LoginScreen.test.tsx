import { render, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/auth/AuthContext';
import { LoginScreen } from './LoginScreen';
import { View, Text } from 'react-native';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const Stack = createNativeStackNavigator<{
  Login: undefined;
  ForgotPassword: undefined;
  Register: undefined;
}>();

async function renderLoginScreen() {
  return render(
    <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
      <AuthProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="ForgotPassword">
              {() => (
                <View>
                  <Text>ForgotPassword</Text>
                </View>
              )}
            </Stack.Screen>
            <Stack.Screen name="Register">
              {() => (
                <View>
                  <Text>Register</Text>
                </View>
              )}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

describe('LoginScreen', () => {
  it('renders all expected elements', async () => {
    const { getByText } = await renderLoginScreen();
    expect(getByText('Iniciar sesión')).toBeTruthy();
    expect(getByText('Correo electrónico')).toBeTruthy();
    expect(getByText('Entrar')).toBeTruthy();
    expect(getByText('Crear una cuenta nueva')).toBeTruthy();
  });

  it('says an account is not needed to review leaves', async () => {
    const { getByText } = await renderLoginScreen();

    expect(getByText('No necesita cuenta para revisar sus hojas.')).toBeTruthy();
  });

  it('does not offer or claim anything it cannot do', async () => {
    const { queryByText } = await renderLoginScreen();

    expect(queryByText('¿Olvido su contraseña?')).toBeNull();
    expect(queryByText('Sistema en linea')).toBeNull();
    expect(queryByText('RESILIENCIA & PRECISION')).toBeNull();
    expect(queryByText(/© 2024/)).toBeNull();
  });

  it('shows validation errors when submitting empty form', async () => {
    const { getByText, findByText } = await renderLoginScreen();

    fireEvent.press(getByText('Entrar'));

    expect(await findByText('Escriba su correo.')).toBeTruthy();
    expect(await findByText('Escriba su contraseña.')).toBeTruthy();
  });
});
