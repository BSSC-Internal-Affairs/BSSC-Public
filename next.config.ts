import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  // Foto event dipanggil langsung dari situs BSSC di BINUS sampai filenya diunduh ke public/.
  // Alamat lama /bssc/gallery sudah pindah ke /bssc/event.
  async redirects() {
    return [{ source: '/bssc/gallery', destination: '/bssc/event', permanent: false }]
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'student-activity.binus.ac.id' }],
  },
  allowedDevOrigins: ['http://localhost:3000'],
  // Bind mount dari drive Windows lewat WSL2 ngga nerusin event inotify ke
  // dalem container, jadi file watcher-nya harus polling. Digate sama env var
  // biar `npm run dev` di host (FS native, inotify jalan) ngga ikut polling.
  watchOptions: process.env.NEXT_WATCH_POLL_MS
    ? { pollIntervalMs: Number(process.env.NEXT_WATCH_POLL_MS) }
    : undefined,
};

export default nextConfig;
