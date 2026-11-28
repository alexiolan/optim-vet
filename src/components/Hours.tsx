import { Fragment } from 'react';
import { clinic } from '../data/clinic.ts';
import { getDict } from '../i18n/index.ts';
import type { Locale } from '../i18n/index.ts';
import { Icon } from './Icon.tsx';

export function Hours({ locale, variant }: { locale: Locale; variant: 'card' | 'table' | 'footer' }) {
  const t = getDict(locale).hours;
  const rows = clinic.hours.map((h) => ({ key: h.key, label: t[h.key], time: `${h.open}–${h.close}` }));

  if (variant === 'table') {
    return (
      <table className="w-full text-[0.9375rem] tabular-nums sm:text-base">
        <caption className="sr-only">{t.caption}</caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} data-hours={r.key} className="group">
              <th scope="row" className="rounded-l-full py-2 pr-2 pl-2.5 text-left font-bold text-navy group-data-today:bg-sky/50 sm:pr-4 sm:pl-3">
                {`${r.label} `}
                <span hidden data-today-pill="" className="rounded-full bg-sky px-2 text-sm font-bold text-navy">
                  {t.today}
                </span>
              </th>
              <td className="rounded-r-full py-2 pr-2.5 text-right whitespace-nowrap group-data-today:bg-sky/50 sm:pr-3">{r.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  const lines = rows.map((r, i) => (
    <Fragment key={r.key}>
      {i > 0 && <br />}
      {variant === 'card' ? <b className="font-bold text-navy">{r.label}</b> : r.label}{' '}
      <span className="whitespace-nowrap">{r.time}</span>
    </Fragment>
  ));

  if (variant === 'footer') return <p className="tabular-nums">{lines}</p>;

  return (
    <div>
      <p className="flex items-center gap-2 font-extrabold text-navy">
        <Icon name="clock" className="size-5 shrink-0" />
        {t.title}
      </p>
      <p className="mt-1.5 tabular-nums">{lines}</p>
    </div>
  );
}
