import { fireEvent, render, screen } from '@testing-library/react';
import { PinGate, SITE_PIN } from '../PinGate';

const site = <p>site content</p>;

describe('PinGate', () => {
  beforeEach(() => window.localStorage.clear());

  it('hides the site until the PIN is entered', () => {
    render(<PinGate>{site}</PinGate>);
    expect(screen.queryByText('site content')).toBeNull();
    fireEvent.change(screen.getByLabelText('PIN'), { target: { value: SITE_PIN } });
    expect(screen.getByText('site content')).toBeInTheDocument();
  });

  it('rejects a wrong PIN and clears the input', () => {
    render(<PinGate>{site}</PinGate>);
    const input = screen.getByLabelText('PIN') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '0000' } });
    expect(screen.queryByText('site content')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('PIN ไม่ถูกต้อง');
    expect(input.value).toBe('');
  });

  it('remembers the unlock on this device', () => {
    const first = render(<PinGate>{site}</PinGate>);
    fireEvent.change(screen.getByLabelText('PIN'), { target: { value: SITE_PIN } });
    first.unmount();
    render(<PinGate>{site}</PinGate>);
    expect(screen.getByText('site content')).toBeInTheDocument();
  });

  it('ignores non-digits', () => {
    render(<PinGate>{site}</PinGate>);
    const input = screen.getByLabelText('PIN') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '5a3' } });
    expect(input.value).toBe('53');
  });
});
