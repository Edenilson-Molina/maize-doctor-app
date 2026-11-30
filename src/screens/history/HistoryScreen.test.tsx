import { render, fireEvent } from '@testing-library/react-native';
import { HistoryScreen } from './HistoryScreen';

const mockGetMockScans = jest.fn();
const mockTabNavigate = jest.fn();

jest.mock('@/data/mockData', () => ({
  getMockScans: () => mockGetMockScans(),
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockTabNavigate }),
}));

const scan = (id: string, label: string) => ({
  id,
  label,
  confidence: 0.95,
  lat: null,
  lon: null,
  createdAt: Date.now(),
});

async function renderHistory() {
  return render(
    <HistoryScreen navigation={{ navigate: jest.fn() } as never} route={{} as never} />,
  );
}

describe('HistoryScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetMockScans.mockReturnValue([scan('a', 'healthy'), scan('b', 'lethal_necrosis')]);
  });

  it('shows each review with name and status, without percentages or search', async () => {
    const { findByText, queryByText, queryByPlaceholderText } = await renderHistory();

    expect(await findByText('Bien')).toBeTruthy();
    expect(await findByText('Actúe pronto')).toBeTruthy();
    expect(queryByText(/%/)).toBeNull();
    expect(queryByText('Desarrollo óptimo del cultivo')).toBeNull();
    expect(queryByPlaceholderText(/Buscar/)).toBeNull();
  });

  it('does not let the photo set the height of its card', async () => {
    const { findAllByTestId } = await renderHistory();

    const [frame] = await findAllByTestId('history-thumbnail');

    expect(frame.props.style).toMatchObject({ position: 'absolute', top: 0, bottom: 0 });
  });

  it('filters by tapping the photo of a class', async () => {
    const { findByLabelText, queryByText } = await renderHistory();

    await fireEvent.press(await findByLabelText('Ver solo Necrosis letal'));

    expect(queryByText('Bien')).toBeNull();
    expect(queryByText('Actúe pronto')).toBeTruthy();
  });

  it('offers to review the first leaf when there is nothing yet', async () => {
    mockGetMockScans.mockReturnValue([]);
    const { findByText, getByLabelText } = await renderHistory();
    expect(await findByText('Todavía no ha revisado ninguna hoja.')).toBeTruthy();

    await fireEvent.press(getByLabelText('Revisar una hoja'));

    expect(mockTabNavigate).toHaveBeenCalledWith('Scan');
  });
});
