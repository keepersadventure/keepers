import {readFileSync} from 'fs';
import {join} from 'path';
import {
  APP_CHROME_HIDDEN_ROUTES,
  isAppChromeHidden,
  isAppTabRoot,
} from '../src/navigation/appChrome';

const read = (rel: string) => readFileSync(join(__dirname, '..', rel), 'utf8');

describe('shared app header and tab bar', () => {
  it('keeps the same chrome on stack pages such as passport, radar, and chats', () => {
    const navigator = read('src/navigation/RootNavigator.tsx');
    const tabs = read('src/navigation/MainTabNavigator.tsx');
    const header = read('src/navigation/AppChromeHeader.tsx');
    const tabBar = read('src/components/AppTabBar.tsx');
    const passport = read('src/screens/passport/AdventurePassportScreen.tsx');
    const intelligence = read(
      'src/screens/adventure/AdventureIntelligenceHubScreen.tsx',
    );
    const scouting = read('src/screens/adventure/ScoutSubmitScreen.tsx');
    const radar = read('src/screens/adventure/AdventureRadarScreen.tsx');
    const recovery = read('src/screens/adventure/RecoveryAssistScreen.tsx');
    const gallery = read('src/screens/gallery/GalleryScreen.tsx');
    const marketplace = read('src/screens/marketplace/MarketplaceHomeScreen.tsx');
    const chats = read('src/screens/chat/ChatInboxScreen.tsx');

    expect(navigator).toContain('<AppChromeHeader />');
    expect(navigator).toContain('<AppTabBar />');
    expect(tabs).toContain('tabBar={() => null}');
    expect(header).toContain('<AppHeader />');
    expect(tabBar).toContain("label: 'Home'");
    expect(tabBar).toContain("label: 'Explore'");
    expect(tabBar).toContain("label: 'Community'");
    expect(tabBar).toContain("label: 'Profile'");

    for (const source of [
      passport,
      intelligence,
      scouting,
      radar,
      recovery,
      gallery,
      marketplace,
      chats,
    ]) {
      expect(source).toContain('BackHeader');
    }
  });

  it('hides chrome only on the fullscreen gallery viewer', () => {
    expect(APP_CHROME_HIDDEN_ROUTES).toEqual(['GalleryViewer']);
    expect(isAppChromeHidden('GalleryViewer')).toBe(true);
    expect(isAppChromeHidden('AdventurePassport')).toBe(false);
    expect(isAppTabRoot('Home')).toBe(true);
    expect(isAppTabRoot('ChatInbox')).toBe(false);
  });
});
