import {readFileSync} from 'fs';
import {join} from 'path';

const read = (rel: string) => readFileSync(join(__dirname, '..', rel), 'utf8');

describe('profile membership details navigation', () => {
  it('opens Membership details on its own screen, not Edit Profile', () => {
    const settings = read('src/screens/settings/SettingsScreen.tsx');
    const navigator = read('src/navigation/RootNavigator.tsx');
    const details = read('src/screens/settings/MembershipDetailsScreen.tsx');

    expect(settings).toContain("navigation.navigate('MembershipDetails')");
    expect(settings).toContain("navigation.navigate('EditProfile')");
    expect(navigator).toContain('MembershipDetailsScreen');
    expect(details).toContain('Membership details');
    expect(details).toContain('Membership number');
  });
});
