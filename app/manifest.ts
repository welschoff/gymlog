import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/dashboard',
    name: 'GymLog',
    short_name: 'GymLog',
    description: 'Track your workouts with GymLog.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    background_color: '#08090c',
    theme_color: '#08090c',
    icons: [
      {
        src: '/icon/192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
