/* Collegamenti universali di Dshift (app iOS): i link https://denqr.com/dshift/share#…
   aprono direttamente l'app sull'iPhone. Apple legge questo file in JSON, senza redirect. */
export const dynamic = 'force-static';

const associazione = {
  applinks: {
    details: [
      {
        appIDs: ['3L45QTHVN4.com.denqr.dshift'],
        components: [{ '/': '/dshift/share*', comment: 'Turni condivisi da Dshift' }],
      },
    ],
  },
};

export function GET() {
  return Response.json(associazione, {
    headers: { 'Cache-Control': 'public, max-age=3600' },
  });
}
