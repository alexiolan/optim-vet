import type { ImageMetadata } from 'astro';
import spaniel from '../assets/gallery/interior-spaniel-shelves.jpg';
import doorSign from '../assets/gallery/logo-door-sign.jpg';
import examTable from '../assets/gallery/nurse-exam-table.jpg';
import catCone1 from '../assets/gallery/patient-cat-cone-1.jpg';
import catCone2 from '../assets/gallery/patient-cat-cone-2.jpg';
import catsSleeping from '../assets/gallery/patient-cats-sleeping.jpg';
import dog from '../assets/gallery/patient-dog.jpg';

export const gallery: {
  image: ImageMetadata;
  alt: { ro: string; ru: string };
}[] = [
  {
    image: spaniel,
    alt: {
      ro: 'Cocker spaniel auriu pe masa de consultație',
      ru: 'Золотистый кокер-спаниель на смотровом столе',
    },
  },
  {
    image: examTable,
    alt: {
      ro: 'Pisică alb-negru pe masa de consultație, în timpul examinării',
      ru: 'Чёрно-белая кошка на смотровом столе во время осмотра',
    },
  },
  {
    image: catCone1,
    alt: {
      ro: 'Pisică gri cu alb, cu guler de protecție, pe o pernă verde',
      ru: 'Серо-белая кошка в защитном воротнике на зелёной подушке',
    },
  },
  {
    image: doorSign,
    alt: {
      ro: 'Afișul Optim-Vet pe ușa de sticlă a clinicii',
      ru: 'Табличка Optim-Vet на стеклянной двери клиники',
    },
  },
  {
    image: catCone2,
    alt: {
      ro: 'Pisică tărcată cu guler de protecție, învelită într-o pătură turcoaz',
      ru: 'Полосатая кошка в защитном воротнике, укутанная в бирюзовый плед',
    },
  },
  {
    image: catsSleeping,
    alt: {
      ro: 'Pisici tărcate dormind ghemuite într-un culcuș pufos gri',
      ru: 'Полосатые кошки спят, свернувшись в пушистой серой лежанке',
    },
  },
  {
    image: dog,
    alt: {
      ro: 'Câine mic, negru cu roșcat, pășind pe podea',
      ru: 'Маленькая чёрно-рыжая собака идёт по полу',
    },
  },
];
