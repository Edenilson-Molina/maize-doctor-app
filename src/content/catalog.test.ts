import fs from 'fs';
import path from 'path';
import { DIAGNOSIS_CLASSES, DIAGNOSIS_MAP } from './diagnosis';
import { STATUS_INFO } from './status';
import { certaintyOf } from './certainty';
import { CLASS_PHOTOS } from './classPhotos';
import { PHOTO_CREDITS } from './licenses';

describe('class catalog', () => {
  it('names every class in everyday words', () => {
    expect(DIAGNOSIS_CLASSES.map((c) => DIAGNOSIS_MAP[c].label)).toEqual([
      'Hoja sana',
      'Roya',
      'Tizón',
      'Mancha gris',
      'Necrosis letal',
      'Gusano cogollero',
      'Falta de nitrógeno',
      'Falta de fósforo',
      'Falta de potasio',
    ]);
    expect(DIAGNOSIS_MAP.common_rust.looks).toBe(
      'Granitos café rojizos en las dos caras de la hoja',
    );
  });

  it('gives each class a status with word and icon', () => {
    expect(DIAGNOSIS_MAP.healthy.status).toBe('ok');
    expect(DIAGNOSIS_MAP.common_rust.status).toBe('watch');
    expect(DIAGNOSIS_MAP.lethal_necrosis.status).toBe('act');
    expect([STATUS_INFO.ok.label, STATUS_INFO.watch.label, STATUS_INFO.act.label]).toEqual([
      'Bien',
      'Vigile',
      'Actúe pronto',
    ]);
  });

  it.each([
    [0.9, 'Muy seguro'],
    [0.89, 'Más o menos seguro'],
    [0.7, 'Más o menos seguro'],
    [0.69, 'Poco seguro'],
  ])('words a confidence of %s', (confidence, label) => {
    expect(certaintyOf(confidence).label).toBe(label);
  });

  it('has a credited reference photo for every class within the size budget', () => {
    const folder = path.join(__dirname, '../../assets/reference');
    const bytes = fs
      .readdirSync(folder)
      .reduce((total, file) => total + fs.statSync(path.join(folder, file)).size, 0);

    expect(bytes).toBeLessThanOrEqual(1024 * 1024);
    for (const cls of DIAGNOSIS_CLASSES) {
      expect(CLASS_PHOTOS[cls]).toBeDefined();
      expect(fs.existsSync(path.join(folder, `${cls}.jpg`))).toBe(true);
      expect(PHOTO_CREDITS.some((credit) => credit.photos.includes(cls))).toBe(true);
    }
    expect(PHOTO_CREDITS.every((credit) => /CC BY 4\.0/.test(credit.license))).toBe(true);
  });
});
