import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from '@/auth/AuthContext';
import { ProfileScreen } from './ProfileScreen';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

let mockVersion: string | null = '1.4.2';

jest.mock('expo-application', () => ({
  get nativeApplicationVersion() {
    return mockVersion;
  },
}));

const mockGetImpactStats = jest.fn();
const mockGetPendingSyncCount = jest.fn();
const mockTrySyncNow = jest.fn();
const mockHasMismatch = jest.fn();

jest.mock('@/api/remoteAuthStatus', () => ({
  hasCredentialMismatch: () => mockHasMismatch(),
}));
const mockAlert = jest.fn();

jest.mock('@/data/queries/pendingSyncQueries', () => ({
  getPendingSyncCount: () => mockGetPendingSyncCount(),
}));

jest.mock('@/api/syncQueue', () => ({
  trySyncNow: () => mockTrySyncNow(),
}));

jest.mock('@/data/queries/impactQueries', () => ({
  getImpactStats: () => mockGetImpactStats(),
}));

async function renderProfileScreen() {
  return render(
    <NavigationContainer>
      <AuthProvider>
        <ProfileScreen />
      </AuthProvider>
    </NavigationContainer>,
  );
}

describe('ProfileScreen', () => {
  beforeEach(() => {
    mockGetImpactStats.mockReset();
    mockGetPendingSyncCount.mockResolvedValue(0);
    mockHasMismatch.mockResolvedValue(false);
    mockTrySyncNow.mockResolvedValue({ status: 'synced', synced: 1, failed: 0 });
    jest.spyOn(Alert, 'alert').mockImplementation((...args) => mockAlert(...args));
  });

  it('shows the real scan count and starting rank while there is no activity', async () => {
    mockGetImpactStats.mockResolvedValue({
      totalScans: 0,
      totalContributions: 0,
      totalActivity: 0,
    });
    const { findByText } = await renderProfileScreen();

    expect(await findByText('Nuevo')).toBeTruthy();
    expect(await findByText('0%')).toBeTruthy();
    expect(
      await findByText("Faltan 10 fotos para el nivel 'Ayudante'."),
    ).toBeTruthy();
  });

  it('reflects real scan and contribution counts once loaded', async () => {
    mockGetImpactStats.mockResolvedValue({
      totalScans: 45,
      totalContributions: 5,
      totalActivity: 50,
    });
    const { findByText } = await renderProfileScreen();

    expect(await findByText('45')).toBeTruthy();
    expect(await findByText('Conocedor del campo')).toBeTruthy();
  });

  it('uses the singular when one photo is missing', async () => {
    mockGetImpactStats.mockResolvedValue({
      totalScans: 9,
      totalContributions: 0,
      totalActivity: 9,
    });
    const { findByText } = await renderProfileScreen();

    expect(await findByText("Falta 1 foto para el nivel 'Ayudante'.")).toBeTruthy();
  });

  it('shows a maximum-rank message once the top tier is reached', async () => {
    mockGetImpactStats.mockResolvedValue({
      totalScans: 180,
      totalContributions: 30,
      totalActivity: 210,
    });
    const { findByText } = await renderProfileScreen();

    expect(await findByText('Maestro del campo')).toBeTruthy();
    expect(
      await findByText('Llegó al nivel más alto. ¡Gracias por su ayuda!'),
    ).toBeTruthy();
  });

  it('offers signing in and explains the account is optional while signed out', async () => {
    mockGetImpactStats.mockResolvedValue({
      totalScans: 0,
      totalContributions: 0,
      totalActivity: 0,
    });
    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('Iniciar Sesión')).toBeTruthy();
    expect(
      await findByText(
        'No necesita cuenta para revisar sus hojas. La cuenta solo sirve para enviar sus fotos y avisos cuando haya internet.',
      ),
    ).toBeTruthy();
    expect(queryByText('Cerrar Sesión')).toBeNull();
  });
});

describe('ProfileScreen facts', () => {
  beforeEach(() => {
    mockVersion = '1.4.2';
    mockGetImpactStats.mockResolvedValue({
      totalScans: 0,
      totalContributions: 0,
      totalActivity: 0,
    });
    mockGetPendingSyncCount.mockResolvedValue(0);
    mockHasMismatch.mockResolvedValue(false);
  });

  it('labels the scan count as analysed photos', async () => {
    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('Fotos analizadas')).toBeTruthy();
    expect(queryByText('Imágenes Validadas')).toBeNull();
  });

  it('shows the installed version', async () => {
    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('DoctorMaíz 1.4.2')).toBeTruthy();
    expect(queryByText(/Agri-Precision/)).toBeNull();
  });

  it('shows only the name when the version is unknown', async () => {
    mockVersion = null;

    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('DoctorMaíz')).toBeTruthy();
    expect(queryByText(/null/)).toBeNull();
  });
});

describe('ProfileScreen pending sync', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetImpactStats.mockResolvedValue({
      totalScans: 0,
      totalContributions: 0,
      totalActivity: 0,
    });
    mockGetPendingSyncCount.mockResolvedValue(0);
    mockHasMismatch.mockResolvedValue(false);
    mockTrySyncNow.mockResolvedValue({ status: 'synced', synced: 2, failed: 0 });
    jest.spyOn(Alert, 'alert').mockImplementation((...args) => mockAlert(...args));
  });

  it('shows how many records are waiting to upload', async () => {
    mockGetPendingSyncCount.mockResolvedValue(2);

    const { findByText } = await renderProfileScreen();

    expect(await findByText('2 envíos pendientes')).toBeTruthy();
  });

  it('uses the singular wording for a single pending record', async () => {
    mockGetPendingSyncCount.mockResolvedValue(1);

    const { findByText } = await renderProfileScreen();

    expect(await findByText('1 envío pendiente')).toBeTruthy();
  });

  it('hides the pending row when everything is synced', async () => {
    mockGetPendingSyncCount.mockResolvedValue(0);

    const { queryByText, findByText } = await renderProfileScreen();

    await findByText('Nuevo');
    expect(queryByText(/pendiente/)).toBeNull();
  });

  it('retries the sync and reports the result when tapped', async () => {
    mockGetPendingSyncCount.mockResolvedValue(2);

    const { findByLabelText, findByText } = await renderProfileScreen();

    await fireEvent.press(await findByLabelText('Enviar ahora'));

    await waitFor(() => expect(mockTrySyncNow).toHaveBeenCalledTimes(1));
    expect(await findByText('Guardado y enviado')).toBeTruthy();
  });
});

describe('ProfileScreen inert settings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetImpactStats.mockResolvedValue({
      totalScans: 0,
      totalContributions: 0,
      totalActivity: 0,
    });
    mockGetPendingSyncCount.mockResolvedValue(0);
    mockHasMismatch.mockResolvedValue(false);
  });

  it('does not offer settings that have no behaviour yet', async () => {
    const { findByLabelText, queryByLabelText, queryByText } = await renderProfileScreen();

    await findByLabelText('Iniciar Sesión');

    for (const label of [
      'Preferencias de Notificaciones',
      'Modo Offline',
      'Soporte Técnico',
      'Configuración de Cuenta',
    ]) {
      expect(queryByLabelText(label)).toBeNull();
    }
    expect(queryByText('Próximamente')).toBeNull();
  });

  it('keeps the working actions enabled', async () => {
    const { findByLabelText } = await renderProfileScreen();

    const signIn = await findByLabelText('Iniciar Sesión');
    expect(signIn.props.accessibilityState?.disabled).toBeFalsy();
  });
});

describe('ProfileScreen credential mismatch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetImpactStats.mockResolvedValue({
      totalScans: 0,
      totalContributions: 0,
      totalActivity: 0,
    });
    mockGetPendingSyncCount.mockResolvedValue(0);
    mockHasMismatch.mockResolvedValue(false);
  });

  it('warns when the local and server passwords diverged', async () => {
    mockHasMismatch.mockResolvedValue(true);

    const { findByText } = await renderProfileScreen();

    expect(await findByText(/no coincide/)).toBeTruthy();
  });

  it('stays quiet when the credentials match', async () => {
    mockHasMismatch.mockResolvedValue(false);

    const { queryByText, findByText } = await renderProfileScreen();

    await findByText('Nuevo');
    expect(queryByText(/no coincide/)).toBeNull();
  });
});
