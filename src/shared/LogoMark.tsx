import { OwlHeadArt } from '@/shared/brand/MascotArt';

/** Brand mark: Captain Hoot's head on a solid horizon-blue tile (`.logo-badge` in index.css). */
export function LogoMark() {
  return (
    <span className="logo-badge shrink-0">
      <OwlHeadArt size={28} />
    </span>
  );
}
