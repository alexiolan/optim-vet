import type { IconName } from '../components/Icon.tsx';

export const ro = {
  meta: {
    title: 'Optim-Vet: clinică veterinară în Ciocana, Chișinău',
    description:
      'Clinică veterinară pe Bd. Mircea cel Bătrân 34/6, în Ciocana, Chișinău. Deschis în fiecare zi. Sună și programează-te.',
    ogLocale: 'ro_MD',
  },
  skip: 'Sari la conținut',
  a11y: { newTab: 'se deschide într-o filă nouă' },
  nav: {
    services: 'Servicii',
    about: 'Despre',
    reviews: 'Recenzii',
    news: 'Noutăți',
    contact: 'Contact',
    menu: 'Meniu',
    closeMenu: 'Închide meniul',
  },
  lang: { label: 'Limba site-ului', ro: 'Română', ru: 'Русский' },
  bar: { label: 'Contact rapid', call: 'Sună', route: 'Traseu' },
  call: { label: 'Sună la clinică' },
  hours: {
    title: 'Deschis în fiecare zi',
    weekdays: 'Luni–Vineri',
    weekend: 'Sâmbătă–Duminică',
    today: 'azi',
    caption: 'Programul clinicii',
  },
  hero: {
    title: 'Aceeași grijă pentru fiecare animal, de acasă sau de pe stradă.',
    lead: 'La Optim-Vet, în Ciocana, câinii și pisicile de acasă și maidanezii aduși de pe stradă primesc aceeași atenție, de la primul consult până la recuperare.',
    call: 'Sună acum',
    route: 'Cum ajungi',
    ratingChip: 'recenzii Google',
    ctChip: 'Tomografie computerizată',
    hoursChip: 'Zilnic de la',
    photoAlt: 'Medic veterinar Optim-Vet zâmbind, cu o pisică învelită într-o pătură',
  },
  services: {
    title: 'Cu ce te putem ajuta',
    lead: 'Investigații, operații și îngrijire după operație, toate în aceeași clinică din Ciocana.',
    items: [
      { icon: 'scan', title: 'Tomografie computerizată', text: 'Vedem în detaliu ce nu se vede la o radiografie obișnuită.' },
      { icon: 'waves', title: 'Ecografie', text: 'O examinare blândă și fără durere a organelor interne.' },
      { icon: 'bone', title: 'Radiografie digitală', text: 'Imagini clare ale oaselor, articulațiilor și toracelui.' },
      { icon: 'endoscope', title: 'Endoscopie', text: 'Privim în interior fără incizii, de exemplu când a înghițit ceva.' },
      { icon: 'microscope', title: 'Laborator', text: 'Analizele se fac chiar în clinică, nu le trimitem în altă parte.' },
      { icon: 'scalpel', title: 'Chirurgie și ortopedie', text: 'Operații complexe: TPLO pentru ligamentul încrucișat și hemilaminectomie.' },
    ] satisfies { icon: IconName; title: string; text: string }[],
    also: { label: 'Și după operație:', text: 'staționar, terapie intensivă, transfuzie și izolator pentru boli infecțioase.' },
    priceCta: 'Află costul:',
  },
  footer: {
    address: 'Ne găsești',
    hours: 'Program',
    contact: 'Telefon',
    demoNote: 'Versiune demonstrativă neoficială, pregătită pentru Optim-Vet.',
  },
};

export type Dict = typeof ro;
