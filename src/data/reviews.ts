export type QuoteData = { author: string; lang: 'ro' | 'ru'; text: string; translation: string; url?: string };

export const reviews: QuoteData[] = [
  {
    author: 'Ina V.',
    lang: 'ro',
    text: 'Aici lucrează specialiști foarte buni, există aparatură performantă și, cel mai important pentru mine, aceeași atitudine față de fiecare animal, indiferent dacă este un maidanez adus de pe stradă sau un cățel de acasă.',
    translation:
      'Здесь работают очень хорошие специалисты, есть современное оборудование и, что для меня важнее всего, одинаковое отношение к каждому животному, будь то дворняга, привезённая с улицы, или домашний щенок.',
  },
  {
    author: 'Inessa T.',
    lang: 'ro',
    text: 'Operația a decurs perfect, iar Luna a rămas internată câteva zile la Optim-Vet. [...] am fost profund impresionați de grija, răbdarea și atenția pe care întreaga echipă i le-a oferit.',
    translation:
      'Операция прошла идеально, а Luna осталась в Optim-Vet на несколько дней. [...] нас глубоко впечатлили забота, терпение и внимание, которые ей уделила вся команда.',
  },
  {
    author: 'Elvira B.',
    lang: 'ro',
    text: 'Vreau să le mulțumesc din tot sufletul medicilor de la clinica Optim-Vet pentru tot ce au făcut pentru Rici! [...] la Optim-Vet am întâlnit medici receptivi, atenți și implicați [...] Recomand din toată inima clinica Optim-Vet.',
    translation:
      'От всей души благодарю врачей клиники Optim-Vet за всё, что они сделали для Rici! [...] в Optim-Vet мы встретили отзывчивых, внимательных и вовлечённых врачей [...] От всего сердца рекомендую клинику Optim-Vet.',
  },
  {
    author: 'Doina N.',
    lang: 'ro',
    text: 'De 4 ani mergem aici și am fost de fiecare dată mai mult decât mulțumită! D-ul Vlad e cel mai receptiv veterinar și mereu cu dispoziție bună. Păcat că nu am descoperit această clinică veterinară mai devreme.',
    translation:
      'Мы ходим сюда уже 4 года и каждый раз были более чем довольны! Влад — самый отзывчивый ветеринар и всегда в хорошем настроении. Жаль, что я не нашла эту ветеринарную клинику раньше.',
  },
  {
    author: 'Anastasia M.',
    lang: 'ro',
    text: 'Cea mai bună clinică veterinară din țară, după părerea mea [...] aici nu am întâlnit oameni care să privească animalul doar prin prisma banilor, ci oameni care încearcă sincer să ajute.',
    translation:
      'Лучшая ветеринарная клиника в стране, на мой взгляд [...] здесь я не встретила людей, которые смотрят на животное только через призму денег, а людей, которые искренне стараются помочь.',
  },
];

export const stories: (QuoteData & { pet: 'Buffy' | 'Luna' | 'Rici' })[] = [
  {
    pet: 'Buffy',
    author: 'Ina V.',
    lang: 'ro',
    text: 'Mulți dintre voi vă amintiți povestea lui Buffy, cățelul căruia i-au fost amputate toate cele patru lăbuțe și coada, în cadrul unei intervenții de o complexitate extraordinară, realizată pentru prima dată în Republica Moldova.',
    translation:
      'Многие из вас помнят историю Buffy, щенка, которому ампутировали все четыре лапки и хвост в ходе операции необычайной сложности, проведённой впервые в Республике Молдова.',
  },
  {
    pet: 'Luna',
    author: 'Inessa T.',
    lang: 'ro',
    text: 'Am ajuns la Optim-Vet anul trecut, disperați și fără prea multe speranțe. [...] hernie de disc. [...] Vladislav a acceptat să o opereze de urgență [...] Datorită lor, astăzi Luna este alături de noi.',
    translation:
      'Мы приехали в Optim-Vet в прошлом году, отчаявшиеся и почти без надежды. [...] грыжа диска. [...] Владислав согласился прооперировать её в срочном порядке [...] Благодаря им сегодня Luna рядом с нами.',
  },
  {
    pet: 'Rici',
    author: 'Elvira B.',
    lang: 'ro',
    text: 'Astăzi, când îl văd pe Rici ca merge din nou pe lăbuțele lui [...] medicii de la Optim-Vet nu doar l-au tratat pe Rici, ci i-au dat o șansă la viață.',
    translation:
      'Сегодня, когда я вижу, что Rici снова ходит на своих лапках [...] врачи Optim-Vet не просто вылечили Rici, они дали ему шанс на жизнь.',
  },
];
