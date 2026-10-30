'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Table, type Column } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/EmptyState';
import { Input, Textarea } from '@/components/ui/Field';
import { Checkbox } from '@/components/ui/RadioCard';
import { Toggle } from '@/components/ui/Toggle';
import { Modal } from '@/components/ui/Modal';
import {
  listAdminPlansFull,
  updateAdminPlan,
  type AdminPlanFull,
  type PlanFeatures,
} from '@/services/adminService';
import { friendlyError } from '@/lib/api';
import { formatDateTime, formatNumber } from '@/utils/format';

function euro(cents: number): string {
  return `€${(cents / 100).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const GB = 1024 ** 3;
const MB = 1024 ** 2;

/** Limiti numerici: chiave, etichetta, se `null` vale "illimitato", unità di misura. */
const LIMITI: { key: keyof PlanFeatures; label: string; illimitato: boolean; unita?: 'gb' | 'mb' }[] = [
  { key: 'dynamic_qr_limit', label: 'QR dinamici', illimitato: true },
  { key: 'static_qr_limit', label: 'QR statici', illimitato: true },
  { key: 'scans_per_dynamic_qr', label: 'Scansioni per QR dinamico', illimitato: true },
  { key: 'team_seats', label: 'Membri del team', illimitato: true },
  { key: 'folder_limit', label: 'Cartelle', illimitato: true },
  { key: 'denqr_form_limit', label: 'Moduli DenQr Form', illimitato: true },
  { key: 'denqr_page_limit', label: 'Pagine DenQr Page', illimitato: true },
  { key: 'idealab_limit', label: 'Spazi IdeaLab attivi', illimitato: true },
  { key: 'idealab_ideas_per_month', label: 'Idee IdeaLab al mese', illimitato: true },
  { key: 'idealab_categories_limit', label: 'Categorie per spazio IdeaLab', illimitato: true },
  { key: 'idealab_emails_per_month', label: 'Email IdeaLab ai partecipanti al mese', illimitato: true },
  { key: 'quiz_limit', label: 'Quiz attivi', illimitato: true },
  { key: 'quiz_questions_limit', label: 'Domande per quiz', illimitato: true },
  { key: 'quiz_attempts_per_month', label: 'Partecipazioni ai quiz al mese', illimitato: true },
  { key: 'lost_limit', label: 'Oggetti DenQr Lost', illimitato: true },
  { key: 'lost_emails_per_month', label: 'Notifiche email DenQr Lost al mese', illimitato: true },
  { key: 'vote_limit', label: 'Votazioni DenQr Vote attive', illimitato: true },
  { key: 'vote_options_limit', label: 'Risposte per votazione', illimitato: true },
  { key: 'vote_votes_per_month', label: 'Voti DenQr Vote al mese', illimitato: true },
  { key: 'analytics_retention_days', label: 'Storico statistiche (giorni)', illimitato: false },
  { key: 'storage_bytes', label: 'Spazio file totale (MB)', illimitato: false, unita: 'mb' },
  { key: 'file_upload_max_bytes', label: 'File singolo max (MB)', illimitato: false, unita: 'mb' },
  { key: 'file_count_limit', label: 'Numero massimo di file', illimitato: true },
  { key: 'file_retention_days', label: 'Conservazione file (giorni)', illimitato: true },
  { key: 'dynamic_qr_retention_days', label: 'Durata QR dinamici (giorni)', illimitato: true },
  { key: 'bulk_batch_limit', label: 'QR per creazione in blocco', illimitato: false },
  { key: 'api_rate_limit_per_min', label: 'Richieste API al minuto', illimitato: false },
];

const FLAG: { key: keyof PlanFeatures; label: string }[] = [
  { key: 'folders', label: 'Cartelle' },
  { key: 'templates', label: 'Template' },
  { key: 'bulk', label: 'Creazione in blocco' },
  { key: 'api', label: 'Accesso API' },
  { key: 'password_protection', label: 'Protezione con password' },
  { key: 'expiration', label: 'Scadenza QR' },
  { key: 'smart_url', label: 'Smart URL' },
  { key: 'utm', label: 'Parametri UTM' },
  { key: 'geofencing', label: 'Geofencing' },
  { key: 'white_label', label: 'White label' },
  { key: 'custom_domain', label: 'Dominio personalizzato' },
  { key: 'integrations', label: 'Integrazioni' },
  { key: 'scan_alerts', label: 'Avvisi di scansione' },
  { key: 'sso_ready', label: 'SSO' },
  { key: 'menu', label: 'Menu digitale' },
  { key: 'denqr_page', label: 'DenQr Page' },
  { key: 'denqr_form', label: 'DenQr Form' },
  { key: 'idealab_voting', label: 'IdeaLab: votazioni' },
  { key: 'idealab_csv_export', label: 'IdeaLab: esportazione CSV' },
  { key: 'idealab_hide_branding', label: 'IdeaLab: senza marchio DenQr' },
  { key: 'quiz_full_stats', label: 'Quiz: classifica e statistiche complete' },
  { key: 'quiz_hide_branding', label: 'Quiz: senza marchio DenQr' },
  { key: 'lost_hide_branding', label: 'DenQr Lost: senza marchio DenQr' },
  { key: 'vote_fullscreen', label: 'DenQr Vote: schermo intero' },
  { key: 'vote_csv_export', label: 'DenQr Vote: esportazione CSV' },
  { key: 'vote_hide_branding', label: 'DenQr Vote: senza marchio DenQr' },
];

const FORMATI = ['png', 'svg', 'pdf', 'eps', 'jpg'];

/** Business → Piani: prezzi e limiti si cambiano qui e il codice non li sovrascrive. */
export function AdminPianiPage() {
  const [dati, setDati] = useState<{ piani: AdminPlanFull[]; stripeConfigurato: boolean } | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [avviso, setAvviso] = useState<string | null>(null);
  const [inModifica, setInModifica] = useState<AdminPlanFull | null>(null);

  const carica = useCallback(() => {
    return listAdminPlansFull()
      .then(setDati)
      .catch((err) => setErrore(friendlyError(err, 'Impossibile caricare i piani.')));
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  const colonne: Column<AdminPlanFull>[] = [
    {
      key: 'name',
      header: 'Piano',
      render: (p) => (
        <span className="block">
          <span className="flex items-center gap-2 text-body font-semibold text-ink">
            {p.name}
            {!p.isPublic && <Badge tone="neutral">Nascosto</Badge>}
          </span>
          <span className="block text-label text-ink-muted">{p.description || p.code}</span>
        </span>
      ),
    },
    {
      key: 'prezzo',
      header: 'Prezzo',
      render: (p) => (
        <span className="block text-body text-ink">
          <b>{p.priceMonthly === 0 ? 'Gratis' : `${euro(p.priceMonthly)}/mese`}</b>
          {p.priceYearly > 0 && <span className="block text-label text-ink-muted">{euro(p.priceYearly)}/anno</span>}
        </span>
      ),
    },
    {
      key: 'limiti',
      header: 'Limiti principali',
      render: (p) => (
        <span className="block text-label text-ink-muted">
          {p.features.dynamic_qr_limit === null ? 'QR dinamici illimitati' : `${formatNumber(p.features.dynamic_qr_limit)} QR dinamici`}
          {' · '}
          {p.features.team_seats === null ? 'team illimitato' : `${p.features.team_seats} ${p.features.team_seats === 1 ? 'utente' : 'utenti'}`}
          {' · '}
          {p.features.storage_bytes >= GB ? `${(p.features.storage_bytes / GB).toFixed(p.features.storage_bytes % GB === 0 ? 0 : 1)} GB` : `${Math.round(p.features.storage_bytes / MB)} MB`}
        </span>
      ),
    },
    {
      key: 'clienti',
      header: 'Clienti attivi',
      align: 'right',
      render: (p) => <span className="text-body font-semibold text-ink">{formatNumber(p.clientiAttivi)}</span>,
    },
    {
      key: 'aggiornato',
      header: 'Aggiornato',
      render: (p) => <span className="text-label text-ink-muted">{formatDateTime(p.updatedAt)}</span>,
    },
    {
      key: 'azioni',
      header: '',
      align: 'right',
      render: (p) => (
        <Button variant="outline" size="sm" iconLeft={<Pencil size={13} />} onClick={() => setInModifica(p)}>
          Modifica
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Piani"
        description="Prezzi, limiti e funzioni di ogni piano. Le modifiche valgono subito per i nuovi abbonamenti e per i limiti di tutti."
      />

      {errore && <Alert tone="error" className="mb-4">{errore}</Alert>}
      {avviso && <Alert tone="success" className="mb-4">{avviso}</Alert>}

      <Alert tone="info" className="mb-4">
        Se cambi un prezzo, su Stripe viene creato un prezzo nuovo e il vecchio archiviato: chi è già abbonato continua a
        pagare l&apos;importo con cui ha sottoscritto, i nuovi clienti vedono quello nuovo. I limiti invece valgono subito per
        tutti i clienti del piano.
      </Alert>

      <Card padding="none">
        {!dati ? (
          <div className="space-y-3 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table columns={colonne} rows={dati.piani} empty={<p className="p-8 text-center text-body text-ink-muted">Nessun piano.</p>} />
        )}
      </Card>

      {inModifica && (
        <ModalePiano
          piano={inModifica}
          stripeConfigurato={dati?.stripeConfigurato ?? false}
          onClose={() => setInModifica(null)}
          onSalvato={(p) => {
            setInModifica(null);
            setAvviso(`Piano ${p.name} aggiornato.`);
            void carica();
          }}
        />
      )}
    </>
  );
}

/* ---------------------------------------------------------------- modale -- */

function ModalePiano({
  piano,
  stripeConfigurato,
  onClose,
  onSalvato,
}: {
  piano: AdminPlanFull;
  stripeConfigurato: boolean;
  onClose: () => void;
  onSalvato: (p: AdminPlanFull) => void;
}) {
  const [name, setName] = useState(piano.name);
  const [description, setDescription] = useState(piano.description);
  const [mensile, setMensile] = useState((piano.priceMonthly / 100).toFixed(2));
  const [annuale, setAnnuale] = useState((piano.priceYearly / 100).toFixed(2));
  const [isPublic, setIsPublic] = useState(piano.isPublic);
  const [features, setFeatures] = useState<PlanFeatures>({ ...piano.features });
  const [salvo, setSalvo] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function setLimite(key: keyof PlanFeatures, valore: number | null) {
    setFeatures((f) => ({ ...f, [key]: valore }));
  }

  function valoreVisibile(l: (typeof LIMITI)[number]): string {
    const v = features[l.key] as number | null;
    if (v === null) return '';
    if (l.unita === 'gb') return String(Math.round((v / GB) * 10) / 10);
    if (l.unita === 'mb') return String(Math.round(v / MB));
    return String(v);
  }

  function aggiornaLimite(l: (typeof LIMITI)[number], testo: string) {
    const n = Number(testo.replace(',', '.'));
    if (testo === '' || Number.isNaN(n)) return setLimite(l.key, l.illimitato ? null : 0);
    if (l.unita === 'gb') return setLimite(l.key, Math.round(n * GB));
    if (l.unita === 'mb') return setLimite(l.key, Math.round(n * MB));
    setLimite(l.key, Math.round(n));
  }

  const centesimi = (s: string) => Math.round(Number(s.replace(',', '.')) * 100);
  const prezzoCambia = centesimi(mensile) !== piano.priceMonthly || centesimi(annuale) !== piano.priceYearly;

  async function salva() {
    setSalvo(true);
    setErrore(null);
    try {
      const m = centesimi(mensile);
      const a = centesimi(annuale);
      if (Number.isNaN(m) || Number.isNaN(a) || m < 0 || a < 0) throw new Error('Prezzo non valido');
      const p = await updateAdminPlan(piano.code, {
        name,
        description,
        priceMonthly: m,
        priceYearly: a,
        isPublic,
        features,
      });
      onSalvato(p);
    } catch (err) {
      setErrore(friendlyError(err, 'Salvataggio non riuscito.'));
    } finally {
      setSalvo(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`Modifica piano ${piano.name}`}
      description={`${formatNumber(piano.clientiAttivi)} clienti attivi su questo piano.`}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={salvo}>
            Annulla
          </Button>
          <Button variant="primary" onClick={salva} loading={salvo}>
            Salva piano
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {errore && <Alert tone="error">{errore}</Alert>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
          <div className="flex items-end pb-2">
            <Toggle checked={isPublic} onChange={setIsPublic} tone="indigo" label="Visibile nella pagina prezzi" />
          </div>
          <Textarea
            label="Descrizione"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
            rows={2}
            containerClassName="sm:col-span-2"
          />
        </div>

        <section>
          <h3 className="mb-3 text-body font-bold text-ink">Prezzo</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Mensile (€)" inputMode="decimal" value={mensile} onChange={(e) => setMensile(e.target.value)} />
            <Input label="Annuale (€)" inputMode="decimal" value={annuale} onChange={(e) => setAnnuale(e.target.value)} />
          </div>
          {prezzoCambia && (
            <p className="mt-2 text-label text-ink-muted">
              {stripeConfigurato
                ? 'Verrà creato un nuovo prezzo su Stripe; gli abbonati attuali restano al prezzo vecchio.'
                : 'Stripe non è configurato: il prezzo cambia solo nel database.'}
            </p>
          )}
        </section>

        <section>
          <h3 className="mb-3 text-body font-bold text-ink">Limiti</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LIMITI.map((l) => {
              const illimitato = features[l.key] === null;
              return (
                <div key={l.key}>
                  <Input
                    label={l.label}
                    inputMode="numeric"
                    value={valoreVisibile(l)}
                    onChange={(e) => aggiornaLimite(l, e.target.value)}
                    disabled={illimitato}
                    placeholder={illimitato ? 'Illimitato' : ''}
                  />
                  {l.illimitato && (
                    <Checkbox
                      className="mt-1.5"
                      checked={illimitato}
                      onChange={(v) => setLimite(l.key, v ? null : 0)}
                      label="Illimitato"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-body font-bold text-ink">Funzioni incluse</h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {FLAG.map((f) => (
              <Checkbox
                key={f.key}
                checked={Boolean(features[f.key])}
                onChange={(v) => setFeatures((prev) => ({ ...prev, [f.key]: v }))}
                label={f.label}
              />
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-body font-bold text-ink">Formati di download</h3>
          <div className="flex flex-wrap gap-4">
            {FORMATI.map((fmt) => (
              <Checkbox
                key={fmt}
                checked={features.download_formats.includes(fmt)}
                onChange={(v) =>
                  setFeatures((prev) => ({
                    ...prev,
                    download_formats: v
                      ? [...prev.download_formats, fmt]
                      : prev.download_formats.filter((x) => x !== fmt),
                  }))
                }
                label={fmt.toUpperCase()}
              />
            ))}
          </div>
        </section>
      </div>
    </Modal>
  );
}

