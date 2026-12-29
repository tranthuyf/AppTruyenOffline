import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface StoryCoverProps {
  src?: string;
  title: string;
  author: string;
  toneClass: string;
  className?: string;
}

export function StoryCover({ src, title, author, toneClass, className = '' }: StoryCoverProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white ${toneClass} ${className}`}
      >
        <BookOpen className="h-6 w-6 text-white/75" aria-hidden="true" />
        <div>
          <p className="font-display text-lg font-semibold leading-snug line-clamp-3">{title}</p>
          <p className="mt-1.5 text-xs text-white/80 truncate">{author}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E7E7E2] dark:bg-[#1E222B] ${className}`}>
      <img
        src={src}
        alt={`Bìa truyện ${title}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
