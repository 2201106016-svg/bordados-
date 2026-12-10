import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  caption,
  className = 'h-56',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="flex flex-col">
      {!failed ? (
        <div className={`relative overflow-hidden bg-[#1E1B1E] border border-[#E5DDD2] ${className}`}>
          <img
            src="/__pdh-sin-foto__"
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#4A153B] to-[#8E1747] text-white/90 p-6 border border-[#E5DDD2] ${className}`}
        >
          <ImageIcon className="w-6 h-6 opacity-80" />
          <span className="text-xs text-center max-w-xs">{alt}</span>
        </div>
      )}
      {caption && (
        <figcaption className="mt-2 text-xs font-serif italic text-[#6B6369]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
