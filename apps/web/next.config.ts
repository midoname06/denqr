import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Le illustrazioni hero sono già ottimizzate (WebP, ~26 KB) e servite
    // da /public: non serve la pipeline di ottimizzazione di next/image.
    unoptimized: true,
  },
  // @qrv/core è un pacchetto workspace non compilato (niente dist/): Next deve
  // trasformarne il sorgente TypeScript come se fosse parte dell'app.
  transpilePackages: ['@qrv/core'],
  webpack(config) {
    // @qrv/core usa import relativi in stile NodeNext (es. './errors.js' che
    // punta a errors.ts): webpack di default non li risolve per un pacchetto
    // esterno consumato come sorgente. tsx/Node lo fanno automaticamente,
    // webpack no — glielo diciamo esplicitamente.
    config.resolve.extensionAlias = {
      ...(config.resolve.extensionAlias ?? {}),
      '.js': ['.ts', '.tsx', '.js'],
    };
    return config;
  },
};

export default nextConfig;
