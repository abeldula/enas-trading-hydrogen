export async function loader() {
  const manifest = {
    name: 'ENAS TRADING | ኢናስ ትሬዲንግ',
    short_name: 'ENAS Trading',
    description:
      'Cross-border sourcing, EV motors, electronics, and B2B trade consulting.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#0f172a',
    icons: [
      {
        src: '/ENASLOGO.webp',
        sizes: 'any',
        type: 'image/webp',
        purpose: 'any maskable',
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}