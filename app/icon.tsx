import { ImageResponse } from 'next/og';
import GymLogIconArtwork from './components/GymLogIconArtwork';

export function generateImageMetadata() {
  return [192, 512].map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: 'image/png' as const,
    alt: 'GymLog',
  }));
}

export default async function Icon({
  id,
}: {
  id: Promise<string | number>;
}) {
  const size = Number(await id);

  return new ImageResponse(<GymLogIconArtwork />, {
    width: size,
    height: size,
  });
}
