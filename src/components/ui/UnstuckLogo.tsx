import React from 'react';
import { useApp } from '../../context/AppContext';

interface UnstuckLogoProps {
  showWordmark?: boolean;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Official UNSTUCK logo using the exact user-provided brand artwork
 * with transparent background and Light/Dark mode variants.
 */
export const UnstuckLogo: React.FC<UnstuckLogoProps> = ({
  showWordmark = true,
  showSubtitle = false,
  size = 'md',
  className = '',
}) => {
  const { resolvedTheme } = useApp();
  const heights = {
    sm: { full: 'h-[24px]', icon: 'h-[26px]', sub: 'text-[9.5px]' },
    md: { full: 'h-[28px]', icon: 'h-[30px]', sub: 'text-[10px]' },
    lg: { full: 'h-[36px]', icon: 'h-[38px]', sub: 'text-[11px]' },
  }[size];

  if (!showWordmark) {
    return (
      <img
        src="/unstuck-icon.png"
        alt="unstuck"
        className={`${heights.icon} w-auto object-contain select-none ${className}`}
      />
    );
  }

  return (
    <div className={`inline-flex flex-col items-start select-none ${className}`}>
      <img
        src={resolvedTheme === 'dark' ? '/unstuck-logo-dark.png' : '/unstuck-logo.png'}
        alt="unstuck"
        className={`${heights.full} w-auto object-contain`}
      />
      {showSubtitle && (
        <span className={`${heights.sub} font-semibold text-[#6B7280] tracking-wider uppercase mt-1 leading-none`}>
          HRMS + CRM
        </span>
      )}
    </div>
  );
};
