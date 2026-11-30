import { fireEvent, render } from '@testing-library/react-native';
import { SeverityGuide } from './SeverityGuide';
import { SEVERITY_DISCLAIMER, SEVERITY_EXPERT_NOTE, SEVERITY_GUIDE } from '@/content/severity';
import { DIAGNOSIS_CLASSES } from '@/content/diagnosis';

describe('SeverityGuide', () => {
  it('renders every level title collapsed by default', async () => {
    const guide = SEVERITY_GUIDE.common_rust;
    const { findByText, queryByText } = await render(<SeverityGuide label="common_rust" />);

    for (const level of guide.levels) {
      expect(await findByText(level.title)).toBeTruthy();
      expect(await findByText(level.extent)).toBeTruthy();
    }
    expect(queryByText(guide.levels[0].signs[0])).toBeNull();
  });

  it('shows the disclaimer that the model does not measure the level', async () => {
    const { findByText } = await render(<SeverityGuide label="common_rust" />);

    expect(await findByText(SEVERITY_DISCLAIMER)).toBeTruthy();
  });

  it('expands signs and actions when a level is pressed', async () => {
    const level = SEVERITY_GUIDE.common_rust.levels[1];
    const { findByText, getByLabelText } = await render(<SeverityGuide label="common_rust" />);

    await fireEvent.press(getByLabelText(`Nivel 2: ${level.title}`));

    expect(await findByText(level.signs[0])).toBeTruthy();
    expect(await findByText(level.actions[0])).toBeTruthy();
  });

  it('collapses a level when it is pressed twice', async () => {
    const level = SEVERITY_GUIDE.common_rust.levels[0];
    const { getByLabelText, queryByText } = await render(<SeverityGuide label="common_rust" />);

    await fireEvent.press(getByLabelText(`Nivel 1: ${level.title}`));
    await fireEvent.press(getByLabelText(`Nivel 1: ${level.title}`));

    expect(queryByText(level.signs[0])).toBeNull();
  });

  it('keeps only one level expanded at a time', async () => {
    const [first, second] = SEVERITY_GUIDE.common_rust.levels;
    const { findByText, getByLabelText, queryByText } = await render(
      <SeverityGuide label="common_rust" />,
    );

    await fireEvent.press(getByLabelText(`Nivel 1: ${first.title}`));
    await fireEvent.press(getByLabelText(`Nivel 2: ${second.title}`));

    expect(queryByText(first.signs[0])).toBeNull();
    expect(await findByText(second.signs[0])).toBeTruthy();
  });

  it.each(DIAGNOSIS_CLASSES.filter((c) => c !== 'healthy'))(
    'asks to confirm with a technician before applying products for "%s"',
    async (label) => {
      const { findByText } = await render(<SeverityGuide label={label} />);

      expect(await findByText(SEVERITY_EXPERT_NOTE)).toBeTruthy();
    },
  );

  it('skips the product note for a healthy leaf', async () => {
    const { queryByText } = await render(<SeverityGuide label="healthy" />);

    expect(queryByText(SEVERITY_EXPERT_NOTE)).toBeNull();
  });

  it('asks to confirm with a technician when a healthy leaf level suggests a product', async () => {
    const level = SEVERITY_GUIDE.healthy.levels[1];
    const { findByText, getByLabelText } = await render(<SeverityGuide label="healthy" />);

    await fireEvent.press(getByLabelText(`Nivel 2: ${level.title}`));

    expect(await findByText(SEVERITY_EXPERT_NOTE)).toBeTruthy();
  });

  it('keeps the scientific scale behind Más información', async () => {
    const level = SEVERITY_GUIDE.common_rust.levels[0];
    const { findByText, getByLabelText, queryByText } = await render(
      <SeverityGuide label="common_rust" />,
    );

    await fireEvent.press(getByLabelText(`Nivel 1: ${level.title}`));
    expect(queryByText(level.scientificScale)).toBeNull();
    await fireEvent.press(getByLabelText('Más información'));

    expect(await findByText(level.scientificScale)).toBeTruthy();
  });

  it('asks what to do and draws each level', async () => {
    const { findByText, getByTestId } = await render(<SeverityGuide label="common_rust" />);

    expect(await findByText('¿Qué hacer?')).toBeTruthy();
    expect(getByTestId('severity-leaf-mild')).toBeTruthy();
    expect(getByTestId('severity-leaf-critical')).toBeTruthy();
  });

  it('shows what to do for a healthy leaf without pressing anything', async () => {
    const { findByText } = await render(<SeverityGuide label="healthy" />);

    expect(await findByText(SEVERITY_GUIDE.healthy.levels[0].actions[0])).toBeTruthy();
  });

  it('describes damage without percentages or centimetres', () => {
    for (const cls of DIAGNOSIS_CLASSES) {
      for (const level of SEVERITY_GUIDE[cls].levels) {
        for (const text of [level.extent, ...level.signs]) {
          expect(text).not.toMatch(/%|\bcm\b|herrumbre|forma de puro|cabeza de alfiler|perdigón/);
        }
      }
    }
  });

  it('renders the two monitoring states for a healthy leaf', async () => {
    const { findByText } = await render(<SeverityGuide label="healthy" />);

    for (const level of SEVERITY_GUIDE.healthy.levels) {
      expect(await findByText(level.title)).toBeTruthy();
    }
  });
});
