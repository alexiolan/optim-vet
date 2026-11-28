import { clinic } from '../data/clinic.ts';
import { getDict } from '../i18n/index.ts';
import type { Locale } from '../i18n/index.ts';
import type { QuoteData } from '../data/reviews.ts';
import { Icon } from './Icon.tsx';

const marks = { ro: ['„', '”'], ru: ['«', '»'] } as const;

export function Quote({ quote, locale, variant }: { quote: QuoteData; locale: Locale; variant: 'bubble' | 'story' }) {
  const t = getDict(locale);
  const translated = quote.lang !== locale;
  const [open, close] = marks[locale];
  const body = (
    <blockquote lang={locale} className={variant === 'bubble' ? 'text-xl leading-[1.45] font-bold text-navy md:text-[1.625rem]' : 'text-base leading-[1.6] md:text-[1.03125rem]'}>
      {`${open}${translated ? quote.translation : quote.text}${close}`}
    </blockquote>
  );
  const caption = (
    <figcaption className={variant === 'bubble' ? 'mt-11 text-center text-[1.0625rem]' : 'mt-4 text-base'}>
      <strong className={`block font-extrabold text-navy ${variant === 'bubble' ? 'text-lg' : ''}`}>{quote.author}</strong>
      {translated ? `${t.reviews.source} (${t.reviews.translatedFrom}) · ` : t.reviews.source}
      {translated && (
        <>
          <a
            href={quote.url ?? clinic.mapsPlaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.reviews.original}: ${quote.author} (${t.a11y.newTab})`}
            className="text-link underline underline-offset-2"
          >
            {t.reviews.original}
          </a>
        </>
      )}
    </figcaption>
  );

  if (variant === 'story')
    return (
      <figure className="m-0 flex flex-1 flex-col justify-between">
        {body}
        {caption}
      </figure>
    );

  return (
    <figure className="m-0 flex flex-1 flex-col">
      <div className="bubble flex-1 rounded-slab-sm bg-white px-6 pt-10 pb-9 text-center md:rounded-photo md:px-16 md:pt-14 md:pb-13">
        <span aria-hidden="true" className="mx-auto mb-5 grid size-14 place-items-center rounded-[20px] bg-blue text-white">
          <Icon name="quote" className="size-6.5 fill-white stroke-none" />
        </span>
        {body}
      </div>
      {caption}
    </figure>
  );
}
