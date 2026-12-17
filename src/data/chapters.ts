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

// Final chapter order and titles supplied by editorial. Summaries use supplied
// copy where available; remaining copy, links and media await sign-off.
// IDs are zero-padded ISO 3166-1 numeric IDs in world-atlas@2.0.2.
// Coordinates are spherical country centroids from d3.geoCentroid applied to
// the matching world-atlas@2.0.2 geometry, rounded to eight decimal places.
// Multi-country chapters use the highlighted country identified by countryId.
// Links deliberately lead to existing country coverage, not invented 2027 articles.
const posterCredit = 'Supplied chapter poster. Original caption and source credit pending.';
const footageCredit = 'Supplied chapter footage. Combined source credit pending.';

export const chapters: Chapter[] = [
  {
    id: 'ukraine', title: 'Ukraine and European security', countryId: '804', coordinates: [31.29243853, 49.18660967],
    summary: 'Placeholder: the war in Ukraine, the future of European security, and the difficult choices surrounding negotiations. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/europe-central-asia/eastern-europe/ukraine',
    image: { src: 'images/ukraine-poster.jpg', alt: 'Dark smoke rises above a city square and surrounding buildings.', credit: posterCredit },
    video: { src: 'videos/ukraine_1.mp4', credit: footageCredit },
  },
  {
    id: 'iran', title: 'Iran, Gulf and Yemen', countryId: '364', coordinates: [54.45297489, 32.47413591],
    summary: 'Placeholder: Iran, Gulf security, Yemen, and options for regional diplomacy. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/gulf-and-arabian-peninsula/iran',
    image: { src: 'images/iran-poster.jpg', alt: 'Flames and dark smoke rise behind buildings at night.', credit: posterCredit },
    video: { src: 'videos/iran-yemen.mp4', credit: footageCredit },
  },
  {
    id: 'sudan', title: 'Sudan', countryId: '729', coordinates: [29.83062275, 15.97161477],
    summary: 'Sudan’s war will enter its fifth year in April.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/horn-africa/sudan',
    image: { src: 'images/sudan-poster.jpg', alt: 'A plume of smoke rises above a low-rise city.', credit: posterCredit },
    video: { src: 'videos/sudan_1.mp4', credit: footageCredit },
  },
  {
    id: 'ethiopia-eritrea', title: 'Ethiopia-Eritrea', countryId: '231', coordinates: [39.55980523, 8.645912],
    summary: 'Ethiopia and Eritrea stepped back from the brink of war last October, with Ethiopian Prime Minister Abiy Ahmed opting not to respond when Eritrean President Isaias Afwerki deployed soldiers in Ethiopia’s northern Tigray region.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/horn-africa/ethiopia',
    image: { src: 'images/ethiopia-eritrea-poster.jpg', alt: 'Several armed people walk along a road toward rocky hills.', credit: posterCredit },
    video: { src: 'videos/ethiopia-eritrea_1.mp4', credit: footageCredit },
  },
  {
    id: 'dr-congo', title: 'Democratic Republic of the Congo', countryId: '180', coordinates: [23.57677488, -2.83865729],
    summary: 'Placeholder: insecurity in eastern Democratic Republic of the Congo, its regional dimensions, and the urgent needs of people displaced by violence. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/africa/great-lakes/democratic-republic-congo',
    image: { src: 'images/dr-congo-poster.jpg', alt: 'Trees frame mist-covered green hills.', credit: posterCredit },
    video: { src: 'videos/DRC-Uganda.mp4', credit: footageCredit },
  },
  {
    id: 'haiti', title: 'Haiti', countryId: '332', coordinates: [-72.65906041, 18.9002618],
    summary: 'The sudden arrival of thousands of troops from El Salvador to Haiti in mid-October has, in some ways, energized the fight against gangs that have held much of Haiti hostage for years.',
    readMoreUrl: 'https://www.crisisgroup.org/latin-america-caribbean/haiti',
    image: { src: 'images/haiti-poster.jpg', alt: 'A white police vehicle in front of people gathered along a street.', credit: posterCredit },
    video: { src: 'videos/haiti_1.mp4', credit: footageCredit },
  },
  {
    id: 'afghanistan-pakistan', title: 'Afghanistan-Pakistan', countryId: '004', coordinates: [66.00378286, 33.84034881],
    summary: 'This past year, Pakistan and Afghanistan have exchanged cross-border fire several times.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/south-asia/afghanistan',
    image: { src: 'images/afghanistan-pakistan-poster.jpg', alt: 'A car travels along a winding mountain road.', credit: posterCredit },
    video: { src: 'videos/Afgh-Pakistan_1.mp4', credit: footageCredit },
  },
  {
    id: 'israel-palestine', title: 'Israel-Palestine', countryId: '275', coordinates: [35.27278731, 31.93982436],
    summary: 'Placeholder: the future of Gaza, the risks of renewed escalation, and the prospects for a political settlement. The approved 2027 assessment will appear here.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/east-mediterranean-mena/israelpalestine',
    image: { src: 'images/israel-palestine-poster.jpg', alt: 'A plume of smoke rises over a coastal city beside a beach and road.', credit: posterCredit },
    video: { src: 'videos/israel-palestine.mp4', credit: footageCredit },
  },
  {
    id: 'syria', title: 'Syria-Israel', countryId: '760', coordinates: [38.52344399, 35.00851139],
    summary: 'Last January, Syria’s new government signed a deal with the Kurdish-led Syrian Democratic Forces (SDF) in the country’s northeast, starting the group’s integration into the state.',
    readMoreUrl: 'https://www.crisisgroup.org/middle-east-north-africa/east-mediterranean-mena/syria',
    image: { src: 'images/syria-poster.jpg', alt: 'People sit in the back of a pickup truck on a road through dry terrain.', credit: posterCredit },
    video: { src: 'videos/syria_1.mp4', credit: footageCredit },
  },
  {
    id: 'taiwan-strait', title: 'Taiwan', countryId: '158', coordinates: [120.97155367, 23.7390204],
    summary: 'Since 2021, U.S. officials have been citing intelligence that Chinese President Xi Jinping has set 2027 as the year by which China’s military should be ready to seize Taiwan. But invading or blockading the island would be an enormous gamble.',
    readMoreUrl: 'https://www.crisisgroup.org/asia/north-east-asia/taiwan-strait-china',
    image: { src: 'images/taiwan-poster.jpg', alt: 'A tall, tiered skyscraper rises above a dense city skyline.', credit: posterCredit },
    video: { src: 'videos/Taiwan.mp4', credit: footageCredit },
  },
];
