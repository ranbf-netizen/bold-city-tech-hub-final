import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function Logo({ size = 'md', showText = true }: LogoProps) {
  const sizes = {
    sm: { img: 28, text1: 'text-xs', text2: 'text-[9px]' },
    md: { img: 36, text1: 'text-sm', text2: 'text-[10px]' },
    lg: { img: 48, text1: 'text-base', text2: 'text-xs' },
  };
  const s = sizes[size];

  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <img
        src="/logo.svg"
        style={{ width: s.img, height: s.img, objectFit: 'contain' }}
        aria-hidden="true"
      />
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-bold tracking-tight text-white ${s.text1}`}>
            Bold City
          </span>
          <span className={`font-semibold tracking-wide text-cyan-300 ${s.text2}`}>
            Tech Hub
          </span>
        </div>
      )}
    </Link>
  );
}
