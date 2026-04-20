export interface PresetImage {
  id: string;
  label: string;
  src: string;
}

export const PRESET_IMAGES: PresetImage[] = [
  {
    id: 'stock-hero',
    label: 'Stock hero',
    src: 'https://ik.imagekit.io/uxderrick/Axmed%20Email/Shutterstock%202208066319.jpg?updatedAt=1776663336645',
  },
  {
    id: 'team-1',
    label: 'Axmed team 1',
    src: 'https://ik.imagekit.io/uxderrick/Axmed%20Email/Pictures%20from%20Axmed%20Teamboard.jpg?updatedAt=1776663214503',
  },
  {
    id: 'team-2',
    label: 'Axmed team 2',
    src: 'https://ik.imagekit.io/uxderrick/Axmed%20Email/Axmed%20Teamboard%2010%20(1).jpg?updatedAt=1776663182469',
  },
  {
    id: 'hero-video-thumb',
    label: 'Hero video thumbnail',
    src: 'https://d99153jgilzfa.cloudfront.net/images/hero-video-thumbnail.webp',
  },
];
