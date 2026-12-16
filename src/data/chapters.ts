export interface Chapter {
  id: string;
  title: string;
  countryId: string;
  coordinates: [number, number];
  summary: string;
  readMoreUrl: string;
  image: { src: string; alt: string; credit: string };
  // Keep image as the poster/fallback. Add video when the approved MP4 arrives.
  video?: { src: string; credit: string; sample?: boolean };
}

// Final chapter order and titles supplied by editorial. Summaries,
// article links and media await 2027 editorial sign-off.
// IDs are zero-padded ISO 3166-1 numeric IDs in world-atlas@2.0.2.
// Coordinates are spherical country centroids from d3.geoCentroid applied to
// the matching world-atlas@2.0.2 geometry, rounded to eight decimal places.
// Multi-country chapters use the highlighted country identified by countryId.
// Links deliberately lead to existing country coverage, not invented 2027 articles.
const photoCredit = 'AFP, supplied wireframe. Original caption and photographer credit pending.';

export const chapters: Chapter[] = [
  {
    id: 'ukraine', title: 'Ukraine and European security', countryId: '804', coordinates: [31.29243853, 49.18660967],
    summary: 'Placeholder: the war in Ukraine, the future of European security, and the difficult choices surrounding negotiations. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/europe-central-asia/eastern-europe/ukraine',
    image: { src: 'images/client-review-sample-poster.jpg', alt: 'Sample video poster: a close-up of a pink flower bud among green leaves.', credit: 'Poster from MDN’s CC0 flower video, for client motion review.' },
    video: { src: 'videos/client-review-sample.mp4', credit: 'Sample footage for motion review: MDN interactive examples, CC0 flower video.', sample: true },
  },
  {
    id: 'iran', title: 'Iran, Gulf and Yemen', countryId: '364', coordinates: [54.45297489, 32.47413591],
    summary: 'Placeholder: Iran, Gulf security, Yemen, and options for regional diplomacy. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/gulf-and-arabian-peninsula/iran',
    image: { src: 'images/wireframe-44.jpeg', alt: 'Bright trails cross the night sky above a lit city.', credit: photoCredit },
  },
  {
    id: 'sudan', title: 'Sudan', countryId: '729', coordinates: [29.83062275, 15.97161477],
    summary: 'Placeholder: the human cost of war in Sudan, the prospects for diplomacy, and the choices facing regional and international powers. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/horn-africa/sudan',
    image: { src: 'images/wireframe-20.jpeg', alt: 'A uniformed man stands beside a burned-out vehicle on a damaged street.', credit: photoCredit },
  },
  {
    id: 'ethiopia-eritrea', title: 'Ethiopia-Eritrea', countryId: '231', coordinates: [39.55980523, 8.645912],
    summary: 'Placeholder: Ethiopia-Eritrea relations, regional security, and options for diplomacy. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/horn-africa/ethiopia',
    image: { src: 'images/photo-placeholder.svg', alt: 'Placeholder for the approved photograph for the Ethiopia-Eritrea chapter.', credit: 'Placeholder photograph. Editorial image and credit required.' },
  },
  {
    id: 'dr-congo', title: 'Democratic Republic of the Congo', countryId: '180', coordinates: [23.57677488, -2.83865729],
    summary: 'Placeholder: insecurity in eastern Democratic Republic of the Congo, its regional dimensions, and the urgent needs of people displaced by violence. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/great-lakes/democratic-republic-congo',
    image: { src: 'images/wireframe-28.jpeg', alt: 'People and motorbikes move along a street lined with small roadside businesses.', credit: photoCredit },
  },
  {
    id: 'haiti', title: 'Haiti', countryId: '332', coordinates: [-72.65906041, 18.9002618],
    summary: 'Placeholder: insecurity in Haiti, the protection of civilians, and the challenge of rebuilding a political process. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/latin-america-caribbean/haiti',
    image: { src: 'images/photo-placeholder.svg', alt: 'Placeholder for the approved photograph for the Haiti chapter.', credit: 'Placeholder photograph. Editorial image and credit required.' },
  },
  {
    id: 'afghanistan-pakistan', title: 'Afghanistan-Pakistan', countryId: '004', coordinates: [66.00378286, 33.84034881],
    summary: 'Placeholder: tensions along the Afghanistan-Pakistan border, cross-border insecurity, and the livelihoods tied to this frontier. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/south-asia/afghanistan',
    image: { src: 'images/wireframe-8.jpeg', alt: 'A line of freight trucks follows a winding road through steep, rocky mountains.', credit: photoCredit },
  },
  {
    id: 'israel-palestine', title: 'Israel-Palestine', countryId: '275', coordinates: [35.27278731, 31.93982436],
    summary: 'Placeholder: the future of Gaza, the risks of renewed escalation, and the prospects for a political settlement. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/east-mediterranean-mena/israelpalestine',
    image: { src: 'images/wireframe-24.jpeg', alt: 'People make their way along a road surrounded by extensively damaged buildings.', credit: photoCredit },
  },
  {
    id: 'syria', title: 'Syria-Israel', countryId: '760', coordinates: [38.52344399, 35.00851139],
    summary: 'Placeholder: Syria-Israel relations, regional security, and options for de-escalation. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/east-mediterranean-mena/syria',
    image: { src: 'images/wireframe-32.jpeg', alt: 'A crowd gathers after dark, waving green, white and black Syrian flags.', credit: photoCredit },
  },
  {
    id: 'taiwan-strait', title: 'Taiwan', countryId: '158', coordinates: [120.97155367, 23.7390204],
    summary: 'Placeholder: tensions across the Taiwan Strait, the danger of miscalculation at sea, and opportunities to keep channels of communication open. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/north-east-asia/taiwan-strait-china',
    image: { src: 'images/wireframe-40.jpeg', alt: 'Naval vessels sail across open water beneath aircraft and a cloudy sky.', credit: photoCredit },
  },
];
