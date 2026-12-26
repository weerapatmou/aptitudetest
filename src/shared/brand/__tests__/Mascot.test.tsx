import { render } from '@testing-library/react';
import { Mascot } from '../Mascot';
import { MASCOT_POSES, OwlHeadArt } from '../MascotArt';

describe('Captain Hoot mascot', () => {
  it.each(MASCOT_POSES)('renders the %s pose as a decorative svg', (pose) => {
    const { container } = render(<Mascot pose={pose} size={120} />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('120');
    // No ids: many mascots can share a page without clashing.
    expect(container.querySelector('[id]')).toBeNull();
  });

  it('exposes an accessible label when titled', () => {
    const { getByRole } = render(<Mascot pose="cheer" title="กัปตันฮูกดีใจ" />);
    expect(getByRole('img', { name: 'กัปตันฮูกดีใจ' })).toBeInTheDocument();
  });

  it('only the hello pose has the waving wing', () => {
    const hello = render(<Mascot pose="hello" />).container;
    const cheer = render(<Mascot pose="cheer" />).container;
    expect(hello.querySelectorAll('.mascot-wing-wave')).toHaveLength(1);
    expect(cheer.querySelectorAll('.mascot-wing-wave')).toHaveLength(0);
  });

  it('renders the head mark at the requested size', () => {
    const { container } = render(<OwlHeadArt size={28} />);
    expect(container.querySelector('svg')!.getAttribute('width')).toBe('28');
  });
});
