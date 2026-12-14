export interface Chapter {
  id: string;
  title: string;
  countryId: string;
  coordinates: [number, number];
  summary: string;
  readMoreUrl: string;
  image: { src: string; alt: string; credit: string };
  // Keep image as the poster/fallback. Add video when the approved MP4 arrives.
  video?: { src: string; credit: string };
}

// DRAFT: order, titles, summaries, locations and links await 2027 editorial sign-off.
// IDs are zero-padded ISO 3166-1 numeric IDs in world-atlas@2.0.2.
// Coordinates are independently authored editorial approximations, never centroids.
// Links deliberately lead to existing country coverage, not invented 2027 articles.
const photoCredit = 'AFP, supplied wireframe. Original caption and photographer credit pending.';

export const chapters: Chapter[] = [
  {
    id: 'sudan', title: 'Sudan', countryId: '729', coordinates: [32.5, 15.5],
    summary: 'Placeholder: the human cost of war in Sudan, the prospects for diplomacy, and the choices facing regional and international powers. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/horn-africa/sudan',
    image: { src: 'images/wireframe-20.jpeg', alt: 'A uniformed man stands beside a burned-out vehicle on a damaged street.', credit: photoCredit },
  },
  {
    id: 'taiwan-strait', title: 'The Taiwan Strait', countryId: '158', coordinates: [121, 24],
    summary: 'Placeholder: tensions across the Taiwan Strait, the danger of miscalculation at sea, and opportunities to keep channels of communication open. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/north-east-asia/taiwan-strait-china',
    image: { src: 'images/wireframe-40.jpeg', alt: 'Naval vessels sail across open water beneath aircraft and a cloudy sky.', credit: photoCredit },
  },
  {
    id: 'syria', title: 'Syria', countryId: '760', coordinates: [36.3, 33.5],
    summary: 'Placeholder: Syria’s political future, the needs of communities after years of war, and the role of neighbouring states. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/east-mediterranean-mena/syria',
    image: { src: 'images/wireframe-32.jpeg', alt: 'A crowd gathers after dark, waving green, white and black Syrian flags.', credit: photoCredit },
  },
  {
    id: 'myanmar', title: 'Myanmar', countryId: '104', coordinates: [96.1, 20],
    summary: 'Placeholder: Myanmar’s overlapping conflicts, the influence of its neighbours, and the search for a political way forward. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/south-east-asia/myanmar',
    image: { src: 'images/wireframe-52.jpeg', alt: 'Delegations meet across a long table with Myanmar and Chinese flags behind them.', credit: photoCredit },
  },
  {
    id: 'dr-congo', title: 'Democratic Republic of Congo', countryId: '180', coordinates: [29.2, -1.7],
    summary: 'Placeholder: insecurity in eastern DR Congo, its regional dimensions, and the urgent needs of people displaced by violence. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/great-lakes/democratic-republic-congo',
    image: { src: 'images/wireframe-28.jpeg', alt: 'People and motorbikes move along a street lined with small roadside businesses.', credit: photoCredit },
  },
  {
    id: 'israel-palestine', title: 'Israel-Palestine', countryId: '275', coordinates: [34.45, 31.5],
    summary: 'Placeholder: the future of Gaza, the risks of renewed escalation, and the prospects for a political settlement. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/east-mediterranean-mena/israelpalestine',
    image: { src: 'images/wireframe-24.jpeg', alt: 'People make their way along a road surrounded by extensively damaged buildings.', credit: photoCredit },
  },
  {
    id: 'afghanistan-pakistan', title: 'Afghanistan and Pakistan', countryId: '004', coordinates: [70.8, 34.1],
    summary: 'Placeholder: tensions along the Afghanistan-Pakistan border, cross-border insecurity, and the livelihoods tied to this frontier. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/south-asia/afghanistan',
    image: { src: 'images/wireframe-8.jpeg', alt: 'A line of freight trucks follows a winding road through steep, rocky mountains.', credit: photoCredit },
  },
  {
    id: 'iran', title: 'Iran and the region', countryId: '364', coordinates: [51.4, 35.7],
    summary: 'Placeholder: the risk of a wider regional confrontation, nuclear diplomacy, and pathways to de-escalation. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/gulf-and-arabian-peninsula/iran',
    image: { src: 'images/wireframe-44.jpeg', alt: 'Bright trails cross the night sky above a lit city.', credit: photoCredit },
  },
  {
    id: 'ukraine', title: 'Russia’s war in Ukraine', countryId: '804', coordinates: [32, 49],
    summary: 'Placeholder: the war in Ukraine, the future of European security, and the difficult choices surrounding negotiations. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/europe-central-asia/eastern-europe/ukraine',
    image: { src: 'images/wireframe-16.jpeg', alt: 'Vladimir Putin and Donald Trump stand on a platform marked Alaska, with an aircraft behind them.', credit: photoCredit },
  },
  {
    id: 'haiti', title: 'Haiti', countryId: '332', coordinates: [-72.3, 18.5],
    summary: 'Placeholder: insecurity in Haiti, the protection of civilians, and the challenge of rebuilding a political process. This tenth chapter is a draft addition to the nine-card wireframe.',
    readMoreUrl: 'https://www.crisisgroup.org/latin-america-caribbean/haiti',
    image: { src: 'images/photo-placeholder.svg', alt: 'Placeholder for the approved photograph for the Haiti chapter.', credit: 'Placeholder photograph. Editorial image and credit required.' },
  },
];
