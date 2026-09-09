'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MailCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { forgotPassword } from '@/services/authService';

/** Richiesta di reset password — invia un link via email se l'account esiste. */
export function PasswordDimenticataPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Card padding="lg" className="text-center">
        <MailCheck size={40} className="mx-auto text-indigo-500" strokeWidth={2} />
        <h1 className="mt-4 text-[22px] font-extrabold text-ink">Controlla la tua email</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Se esiste un account con l’indirizzo <strong>{email}</strong>, ti abbiamo inviato un
          link per reimpostare la password.
        </p>
        <p className="mt-6 text-[13px] text-ink-muted">
          <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
            Torna al login
          </Link>
        </p>
      </Card>
    );
  }

  return (
    <Card padding="lg">
      <h1 className="text-[24px] font-extrabold text-ink">Password dimenticata</h1>
      <p className="mt-2 text-[13.5px] text-ink-muted">
        Inserisci la tua email: ti mandiamo un link per crearne una nuova.
      </p>

      <form
        className="mt-7 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          await forgotPassword(email);
          setLoading(false);
          setSent(true);
        }}
      >
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="nome@esempio.it"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          iconRight={<ArrowRight size={16} strokeWidth={2.5} />}
        >
          Invia il link
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        <Link href="/login" className="font-semibold text-indigo-500 hover:underline">
          Torna al login
        </Link>
      </p>
    </Card>
  );
}
