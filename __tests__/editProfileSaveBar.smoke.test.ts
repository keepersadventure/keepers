import {readFileSync} from 'fs';
import {join} from 'path';

describe('edit profile floating save bar', () => {
  it('keeps Save changes pinned above the form instead of only at the end', () => {
    const source = readFileSync(
      join(__dirname, '../src/screens/settings/EditProfileScreen.tsx'),
      'utf8',
    );
    expect(source).toContain('styles.floatBar');
    expect(source).toContain('Save changes');
    expect(source).toContain('FLOAT_BAR_CONTENT_INSET');
    expect(source).not.toContain('styles.actions');
  });
});
