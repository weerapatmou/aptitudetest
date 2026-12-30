import { fireEvent, render, screen } from '@testing-library/react';
import { AppHeader } from '@/shared/AppHeader';
import { AccountContext, PRIVACY_HASH, type AccountApi } from '../account';

const api = (over: Partial<AccountApi> = {}): AccountApi => ({
  account: { uid: 'u1', name: 'Test Pilot', email: 'pilot@example.com', photo: null },
  status: 'idle',
  signOut: vi.fn(async () => undefined),
  deleteAccount: vi.fn(async () => undefined),
  ...over,
});

const header = (value: AccountApi | null) =>
  render(
    <AccountContext.Provider value={value}>
      <AppHeader section="aptitude" onNav={() => undefined} />
    </AccountContext.Provider>,
  );

afterEach(() => {
  window.location.hash = '';
  vi.restoreAllMocks();
});

describe('account menu in the site header', () => {
  it('is absent when nobody is signed in (PIN mode)', () => {
    header(null);
    expect(screen.queryByRole('button', { name: /บัญชี/ })).toBeNull();
  });

  it('shows the account and sync status, and signs out', () => {
    const a = api();
    header(a);
    fireEvent.click(screen.getByRole('button', { name: 'บัญชี: Test Pilot' }));
    expect(screen.getByText('pilot@example.com')).toBeInTheDocument();
    expect(screen.getByText('บันทึกในบัญชีแล้ว')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'ออกจากระบบ' }));
    expect(a.signOut).toHaveBeenCalled();
  });

  it('says when changes are waiting to sync', () => {
    header(api({ status: 'offline' }));
    fireEvent.click(screen.getByRole('button', { name: /บัญชี/ }));
    expect(screen.getByText(/ออฟไลน์/)).toBeInTheDocument();
  });

  it('asks before deleting the account', () => {
    const a = api();
    header(a);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole('button', { name: /บัญชี/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'ลบบัญชีและข้อมูล' }));
    expect(a.deleteAccount).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('menuitem', { name: 'ลบบัญชีและข้อมูล' }));
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(a.deleteAccount).toHaveBeenCalled();
  });

  it('links to the privacy policy', () => {
    header(api());
    fireEvent.click(screen.getByRole('button', { name: /บัญชี/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'นโยบายความเป็นส่วนตัว' }));
    expect(window.location.hash).toBe(PRIVACY_HASH);
  });
});
