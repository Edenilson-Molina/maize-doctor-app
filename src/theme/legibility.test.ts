import fs from 'fs';
import path from 'path';

const SRC = path.join(__dirname, '..');

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

const FILES = [...sourceFiles(SRC), path.join(SRC, '../App.tsx')];

function offenders(pattern: RegExp): string[] {
  return FILES.filter((file) => pattern.test(fs.readFileSync(file, 'utf8'))).map((file) =>
    path.basename(file),
  );
}

describe('legibility', () => {
  it('uses no Inter or JetBrains Mono', () => {
    expect(offenders(/font-inter|font-jetbrains|Inter_|JetBrains/)).toEqual([]);
  });

  it('writes nothing smaller than 14 px', () => {
    expect(offenders(/text-xs\b|text-sm\b|label-sm|text-\[(\d|1[0-3])px\]/)).toEqual([]);
    expect(offenders(/fontSize:\s*(\d|1[0-3])\b/)).toEqual([]);
  });

  it('uses no muted greens or grey for text and icons', () => {
    expect(offenders(/#86af99|#75b393|#717973|on-primary-container|on-tertiary-container/)).toEqual(
      [],
    );
  });
});
