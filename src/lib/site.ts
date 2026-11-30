import { clinic } from '../data/clinic.ts';
import type { Locale } from '../i18n/index.ts';

export const mapsEmbedUrl = (locale: Locale) =>
  `https://maps.google.com/maps?q=Optim-VET+Clinica+Veterinar%C4%83,+Bulevardul+Mircea+cel+B%C4%83tr%C3%AEn+34/6,+Chi%C8%99in%C4%83u&z=16&output=embed&hl=${locale}`;

export const formatRating = (locale: Locale) => clinic.rating.value.toLocaleString(locale === 'ro' ? 'ro-MD' : 'ru-MD');

export const veterinaryCareJsonLd = (opts: { url: string; image: string }): Record<string, any> => ({
  '@context': 'https://schema.org',
  '@type': 'VeterinaryCare',
  name: clinic.name,
  url: opts.url,
  image: opts.image,
  telephone: clinic.phone.e164,
  email: clinic.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: clinic.address.street,
    addressLocality: clinic.address.city,
    postalCode: clinic.address.postalCode,
    addressCountry: clinic.address.country,
  },
  geo: { '@type': 'GeoCoordinates', latitude: clinic.geo.lat, longitude: clinic.geo.lng },
  openingHoursSpecification: clinic.hours.map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: h.days,
    opens: h.open,
    closes: h.close,
  })),
  sameAs: [clinic.instagram, clinic.facebook],
});
