'use client';

import { useEffect, useState } from 'react';
import { profile } from '@/data/site';

type StampDetails = {
  date: string;
  time: string;
  dateTime: string;
};

function getKolkataStamp(date: Date): StampDetails {
  return {
    date: new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
    }).format(date),
    time: new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: 'h12',
    }).format(date),
    dateTime: date.toISOString(),
  };
}

export function ContactInfoCard() {
  const [stamp, setStamp] = useState<StampDetails>({
    date: '-- ---',
    time: '--:--',
    dateTime: '',
  });

  useEffect(() => {
    const updateStamp = () => setStamp(getKolkataStamp(new Date()));
    updateStamp();
    const interval = window.setInterval(updateStamp, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_100px] items-start gap-3 max-[380px]:grid-cols-1">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--contact-paper-muted)]">To</p>
        <h3 className="mt-2 text-[1.375rem] font-semibold leading-tight tracking-[-0.02em] text-[var(--contact-paper-ink)]">
          {profile.name}
        </h3>
        <p className="mt-1 text-[0.9375rem] leading-6 text-[var(--contact-paper-ink)]">
          {profile.role}
        </p>
        <p className="text-[0.9375rem] leading-6 text-[var(--contact-paper-ink)]">
          Kerala, India
        </p>
      </div>

      <div
        aria-hidden="true"
        className="mt-1 flex h-[106px] w-[100px] rotate-[-7deg] items-center justify-center justify-self-end border border-dashed border-[var(--contact-paper-muted)] p-2 text-center max-[380px]:mt-3"
      >
        <div className="flex size-[84px] flex-col items-center justify-center rounded-full border-2 border-[var(--contact-paper-ink)] p-1">
          <div className="flex size-full flex-col items-center justify-center rounded-full border border-[var(--contact-paper-ink)]">
            <span className="text-[0.625rem] leading-4 text-[var(--contact-paper-muted)]">
              Kerala
            </span>
            <time
              dateTime={stamp.dateTime || undefined}
              className="text-sm font-semibold leading-4 text-[var(--contact-paper-ink)]"
            >
              {stamp.date}
            </time>
            <span className="text-[0.625rem] leading-4 text-[var(--contact-paper-muted)]">
              {stamp.time}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
