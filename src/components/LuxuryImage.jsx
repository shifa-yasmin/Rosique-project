import { useState, useEffect } from 'react';
import { FALLBACK_IMAGE } from '../utils/formatters';

const LuxuryImage = ({ src, alt, className = '', ...props }) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_IMAGE);

  useEffect(() => {
    setImgSrc(src || FALLBACK_IMAGE);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt || 'ROSIQUE Fine Jewellery'}
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
      }}
      className={className}
      {...props}
    />
  );
};

export default LuxuryImage;
