import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /* Due layout radice (sito per lingua e app): la 404 degli indirizzi che non
     esistono la disegna `app/global-not-found.tsx`. */
  // webpackMemoryOptimizations abbassa il picco di memoria della compilazione:
  // sul builder di Railway la build si fermava senza errori (memoria esaurita)
  // con i dizionari delle 6 lingue.
  experimental: { globalNotFound: true, webpackMemoryOptimizations: true },
  // Titolo, descrizione e dati dei social stanno sempre nel <head>, per ogni
  // user-agent: di default Next li "streamma" a fine pagina per i browser e
  // per Googlebot (che esegue il JavaScript), ma strumenti SEO e anteprime
  // li leggono solo nel <head>. Le pagine sono statiche, quindi non costa nulla.
  htmlLimitedBots: /.*/,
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
