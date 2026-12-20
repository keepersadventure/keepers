import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '..');

const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('Marketplace classifieds buyer experience', () => {
  it('removes cart and checkout screens from navigation', () => {
    const navigator = read('src/navigation/RootNavigator.tsx');
    const types = read('src/navigation/types.ts');
    const linking = read('src/config/linking.ts');
    expect(navigator).not.toMatch(/MarketplaceCart/);
    expect(navigator).not.toMatch(/MarketplaceOrders/);
    expect(types).not.toMatch(/MarketplaceCart/);
    expect(types).not.toMatch(/MarketplaceOrders/);
    expect(linking).not.toMatch(/marketplace\/cart/);
    expect(linking).not.toMatch(/marketplace\/orders/);
  });

  it('makes Chat with Seller the primary listing action', () => {
    const detail = read('src/screens/marketplace/MarketplaceListingDetailScreen.tsx');
    expect(detail).toMatch(/Chat with Seller/);
    expect(detail).toMatch(/Call Seller/);
    expect(detail).toMatch(/contactAvailable/);
    expect(detail).not.toMatch(/Add to cart/);
    expect(detail).not.toMatch(/View cart/);
    expect(detail).not.toMatch(/Checkout/);
    expect(detail).toMatch(/Keepers does not process Marketplace payments/);
  });

  it('does not call marketplace cart or order APIs', () => {
    const api = read('src/api/communityApi.ts');
    expect(api).not.toMatch(/\/marketplace\/cart/);
    expect(api).not.toMatch(/\/marketplace\/orders/);
  });
});
