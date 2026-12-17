import { useState } from 'react';
import { Car as CarIcon } from 'lucide-react';

interface CarImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function CarImage({ src, alt, title, className = 'w-full h-full object-cover' }: CarImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#eef1f6] to-[#dfe4ec] text-[#525b66] p-6 text-center">
        <CarIcon className="w-10 h-10 mb-2 opacity-60" strokeWidth={1.5} />
        <span className="text-sm font-medium">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
