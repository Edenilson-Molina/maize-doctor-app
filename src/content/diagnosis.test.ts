import {
  DIAGNOSIS_CLASSES,
  DIAGNOSIS_MAP,
  type DiagnosisClass,
} from './diagnosis';

describe('DIAGNOSIS_CLASSES', () => {
  it('contains exactly 9 classes', () => {
    expect(DIAGNOSIS_CLASSES).toHaveLength(9);
  });

  it('includes all expected classes', () => {
    const expected: DiagnosisClass[] = [
      'healthy',
      'common_rust',
      'northern_corn_leaf_blight',
      'gray_leaf_spot',
      'lethal_necrosis',
      'fall_armyworm',
      'nitrogen_deficiency',
      'phosphorus_deficiency',
      'potassium_deficiency',
    ];
    expect(DIAGNOSIS_CLASSES).toEqual(expected);
  });
});

describe('DIAGNOSIS_MAP', () => {
  it('has an entry for every class', () => {
    for (const cls of DIAGNOSIS_CLASSES) {
      expect(DIAGNOSIS_MAP[cls]).toBeDefined();
    }
  });

  it.each(DIAGNOSIS_CLASSES)('entry "%s" has required fields', (cls) => {
    const info = DIAGNOSIS_MAP[cls];
    expect(info.label.length).toBeGreaterThan(0);
    expect(info.looks.length).toBeGreaterThan(0);
    expect(['ok', 'watch', 'act']).toContain(info.status);
  });

  it('only a healthy leaf is fine', () => {
    for (const cls of DIAGNOSIS_CLASSES) {
      expect(DIAGNOSIS_MAP[cls].status === 'ok').toBe(cls === 'healthy');
    }
  });
});
