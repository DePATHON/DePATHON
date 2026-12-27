import type { ReactNode } from 'react';

export interface VerticalNavItemProps {
  indexLabel?: '01' | '02' | '03';
  label: string;
  icon: ReactNode;
  isActive: boolean;
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onClick: () => void;
  ariaCurrent?: 'page' | 'location' | 'step' | true | false;
}

export function VerticalNavItem({
  label,
  icon,
  isActive,
  isHovered,
  onHoverStart,
  onHoverEnd,
  onClick,
  ariaCurrent,
}: VerticalNavItemProps) {
  const lines = label.split('\n');
  const accessibleLabel = lines.join(' ');

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      aria-label={accessibleLabel}
      aria-current={ariaCurrent || undefined}
      className={[
        'depathon-vnav__item',
        isHovered ? 'depathon-vnav__item--hovered' : '',
        isActive ? 'depathon-vnav__item--active' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="depathon-vnav__icon" aria-hidden="true">
        {icon}
      </span>

      <span className="depathon-vnav__label" aria-hidden="true">
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
    </button>
  );
}
