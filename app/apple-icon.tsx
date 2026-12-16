import { ImageResponse } from 'next/og';
import GymLogIconArtwork from './components/GymLogIconArtwork';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(<GymLogIconArtwork />, size);
}
