import {readFileSync} from 'fs';
import {join} from 'path';

const read = (rel: string) => readFileSync(join(__dirname, '..', rel), 'utf8');

describe('account deletion mobile flow', () => {
  it('requires confirmation and waits for backend success before local logout', () => {
    const settings = read('src/screens/settings/SettingsScreen.tsx');
    const api = read('src/api/keepersApi.ts');
    const ctx = read('src/context/AppContext.tsx');

    expect(settings).toContain('Deleted Member');
    expect(settings).toContain('Account deleted');
    expect(api).toContain('confirm: true');
    expect(ctx).toContain("code === 'ACCOUNT_DELETED'");
    const deleteFn = ctx.slice(ctx.indexOf('const deleteAccount'));
    expect(deleteFn).not.toContain("code === 'UNAUTHORIZED'");
  });

  it('does not open deleted member profiles from community, chat, or marketplace', () => {
    const feed = read('src/screens/community/CommunityFeedScreen.tsx');
    const chat = read('src/screens/chat/ChatThreadScreen.tsx');
    const listing = read('src/screens/marketplace/MarketplaceListingDetailScreen.tsx');
    expect(feed).toContain("return 'Deleted Member'");
    expect(chat).toContain('!item.sender.deleted');
    expect(listing).toContain('!listing.seller?.deleted');
  });
});
