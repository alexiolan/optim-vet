export const clinic = {
  name: 'Optim-Vet',
  legalName: 'OPTIM-VET S.R.L.',
  address: {
    street: 'Bd. Mircea cel Bătrân 34/6',
    district: 'Ciocana',
    city: 'Chișinău',
    postalCode: 'MD-2075',
    country: 'MD',
  },
  geo: { lat: 47.0538665, lng: 28.8914815 },
  phone: { tel: 'tel:+37378150263', e164: '+37378150263', local: '0781 50 263', intl: '+373 781 50 263' },
  email: 'optimvet@yahoo.com',
  hours: [
    { key: 'weekdays', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], open: '08:00', close: '22:00' },
    { key: 'weekend', days: ['Saturday', 'Sunday'], open: '08:00', close: '15:30' },
  ],
  rating: { value: 4.6, count: 668 },
  instagram: 'https://www.instagram.com/clinica_veterinara_optimvet/',
  facebook: 'https://www.facebook.com/clinicaveterinaraoptimvet/',
  mapsPlaceUrl: 'https://www.google.com/maps?cid=6931025681988965398',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=47.0538665,28.8914815',
  press: {
    newsmaker: 'https://www.youtube.com/watch?v=dOh4Us0r0Nc',
    aufpet: 'https://www.youtube.com/watch?v=5ywESBOcHhs',
  },
} as const;

export type HoursKey = 'weekdays' | 'weekend';
