import { render } from '@testing-library/react-native';
import { HistoryScreen } from './HistoryScreen';

jest.mock('@/data/mockData', () => ({
  getMockScans: () => [
    {
      id: 'scan-healthy',
      label: 'healthy',
      confidence: 0.95,
      lat: null,
      lon: null,
      createdAt: Date.now(),
    },
  ],
}));

describe('HistoryScreen', () => {
  it('describes only the analysed leaf for a healthy result', async () => {
    const { findByText, queryByText } = await render(
      <HistoryScreen navigation={{ navigate: jest.fn() } as never} route={{} as never} />,
    );

    expect(await findByText('Hoja sin señales de enfermedad')).toBeTruthy();
    expect(queryByText('Desarrollo óptimo del cultivo')).toBeNull();
  });
});
