import fs from 'fs';
import path from 'path';

const COMPONENTS = path.join(__dirname, '../components');

describe('photo sizing', () => {
  it('releases the intrinsic height of every photo sized by aspect ratio', () => {
    const offenders = fs
      .readdirSync(COMPONENTS)
      .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
      .filter((file) => {
        const source = fs.readFileSync(path.join(COMPONENTS, file), 'utf8');
        const ratios = source.match(/aspectRatio:/g)?.length ?? 0;
        const released = source.match(/height: undefined/g)?.length ?? 0;
        return ratios !== released;
      });

    expect(offenders).toEqual([]);
  });
});
