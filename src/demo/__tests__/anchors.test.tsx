import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { App } from '../App';
import { parseHash } from '../route';
import { isAnchorHash } from '@/shared/inPage';

// A plain "#section" hash is a jump inside the page, never a route: it used to
// send the reader back to the home page.

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/#/interview-guide');
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => vi.restoreAllMocks());

describe('in-page anchors', () => {
  it('a section hash is not a route', () => {
    expect(parseHash('#summary')).toBeNull();
    expect(isAnchorHash('#summary')).toBe(true);
    expect(isAnchorHash('#/interview-guide')).toBe(false);
    expect(isAnchorHash('')).toBe(false);
  });

  it('clicking a contents link scrolls and keeps the route', () => {
    render(<App />);
    const toc = screen.getAllByRole('navigation', { name: 'สารบัญ' })[0]!;
    const link = toc.querySelector('a')!;
    fireEvent.click(link);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    expect(window.location.hash).toBe('#/interview-guide');
  });

  it('a typed section hash stays on the page', () => {
    render(<App />);
    act(() => {
      window.history.pushState(null, '', '/#sources');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(window.location.hash).toBe('#/interview-guide');
    expect(document.getElementById('sources')).not.toBeNull();
  });
});
