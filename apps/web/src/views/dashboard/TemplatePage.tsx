'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { QrPreview } from '@/components/qr/QrPreview';
import { TEMPLATES } from '@/mock/account';
import { DEFAULT_DESIGN } from '@/types/qr';
import { cn } from '@/utils/cn';
import { useT } from '@/i18n/Traduzioni';

/** Template — griglia dei preset di design (come nei mockup "Scegli un template"). */
export function TemplatePage() {
  const tr = useT();
  const [selected, setSelected] = useState(TEMPLATES[0]!.id);

  return (
    <>
      <PageHeader
        title={tr("Template")}
        description={tr("Preset di design riutilizzabili su tutti i tuoi QR Code.")}
        actions={
          <Button variant="primary" size="md" iconLeft={<Plus size={15} />}>
            {tr("Nuovo template")}
          </Button>
        }
      />

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {TEMPLATES.map((t) => {
          const active = t.id === selected;
          return (
            <li key={t.id}>
              <Card
                interactive
                padding="md"
                className={cn(
                  'flex h-full flex-col items-center text-center',
                  active && 'border-indigo-500 shadow-raised',
                )}
                onClick={() => setSelected(t.id)}
              >
                <QrPreview
                  payload={t.id}
                  showBrackets={false}
                  size={128}
                  design={{
                    ...DEFAULT_DESIGN,
                    foreground: t.foreground,
                    gradient: t.gradient,
                    pattern: t.pattern,
                    eyeStyle: t.eyeStyle,
                    frame: 'none',
                  }}
                />
                <h2 className="mt-4 flex items-center gap-1.5 text-body font-bold text-ink">
                  {tr(t.name)}
                  {active && <Check size={14} className="text-indigo-500" strokeWidth={3} />}
                </h2>
                <p className="mt-1 text-label leading-snug text-ink-muted">
                  {tr(t.description)}
                </p>
              </Card>
            </li>
          );
        })}

        <li>
          <Card
            interactive
            padding="md"
            className="flex h-full min-h-64 flex-col items-center justify-center gap-3 border-dashed text-center"
          >
            <span
              className="flex size-12 items-center justify-center rounded-pill bg-canvas"
              aria-hidden
            >
              <Plus size={22} className="text-ink-subtle" />
            </span>
            <span className="text-body font-semibold text-ink">{tr("Personalizza")}</span>
            <span className="text-label text-ink-muted">
              {tr("Crea un template dal tuo design.")}
            </span>
          </Card>
        </li>
      </ul>
    </>
  );
}
