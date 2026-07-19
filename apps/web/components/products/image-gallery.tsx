'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div>
      <div className="aspect-square relative bg-muted rounded-lg overflow-hidden mb-4">
        {images[selectedImage] ? (
          <Image src={images[selectedImage]} alt={alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            No Image
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              aria-label={`View image ${index + 1}`}
              className={`relative w-20 h-20 flex-shrink-0 rounded-md overflow-hidden border-2 ${
                selectedImage === index ? 'border-primary-500' : 'border-transparent'
              }`}
            >
              <Image src={image} alt={`${alt} ${index + 1}`} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
