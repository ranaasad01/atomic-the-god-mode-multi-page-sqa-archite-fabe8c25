'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode, useEffect, useState } from 'react';

export default function LocaleProvider({ children }: { children?: ReactNode }) {
  const [messages, setMessages] = useState<Record<string, string>>({});

  useEffect(() => {
    import('@/messages/en.json')
      .then((mod) => setMessages(mod.default as Record<string, string>))
      .catch(() => setMessages({}));
  }, []);

  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
