import { metaPagina } from '@/lib/seo';
import { conSchema } from '@/lib/jsonLd';
import { ProdottoOspitatoLanding } from '@/views/ProdottoOspitatoLanding';
import { PRODOTTI_OSPITATI } from '@/content/prodottiOspitati';

const c = PRODOTTI_OSPITATI.idealab;

export const generateMetadata = metaPagina({ path: c.path, title: c.metaTitle, description: c.metaDescription });

function Vista() {
  return <ProdottoOspitatoLanding prodotto="idealab" />;
}

export default conSchema(Vista, { path: c.path, nome: c.nome, extra: [{ domande: c.faq }] });
