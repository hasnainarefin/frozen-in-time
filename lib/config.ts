// Single place for competition content and rules. Edit here.
export const COMPETITION = {
  name: 'Frozen in Time 4.0',
  organizer: 'KUET Photographic Society',
  short: 'KUETPS',
  timezone: 'Asia/Dhaka',
  categories: ['Nature', 'Street', 'Portrait', 'Wildlife', 'Architecture', 'Abstract'],
  departments: [
    'Civil Engineering (CE)', 'Electrical & Electronic Engineering (EEE)', 'Mechanical Engineering (ME)', 'Computer Science & Engineering (CSE)',
    'Electronics & Communication Engineering (ECE)', 'Industrial Engineering & Management (IEM)', 'Building Engineering & Construction Management',
    'Urban & Regional Planning (URP)', 'Leather Engineering (LE)', 'Textile Engineering (TE)', 'Materials Science & Engineering (MSE)', 'Architecture',
    'Biomedical Engineering (BME)', 'Energy Science & Engineering (ESE)', 'Chemical Engineering (ChE)', 'Mechatronics Engineering (MTE)',
  ],
  batches: ['2K21', '2K22', '2K23', '2K24', '2K25'],
  maxPhotosPerParticipant: 10,
  maxFileSizeMB: 10,
  allowedTypes: ['image/jpeg', 'image/png'],
  allowedExt: ['jpg', 'jpeg', 'png'],
  contact: { phone: '+880 1772895851', email: 'kuetps.offcial@gmail.com' }, 
};

// Past exhibition photographs shown in the hero. Put files in public/exhibitions/ (1.jpg to 5.jpg) and edit captions here.
export const EXHIBITIONS = [
  { src: '/exhibitions/1.jpg', caption: 'Frozen in Time 3.0', year: '2026' },
  { src: '/exhibitions/2.jpg', caption: 'Frozen in Time 3.0', year: '2026' },
  { src: '/exhibitions/3.jpeg', caption: 'Frozen in Time 3.0', year: '2026' },
  { src: '/exhibitions/4.jpeg', caption: 'Frozen in Time 3.0', year: '2026' },
  { src: '/exhibitions/5.jpg', caption: '', year: '2026' },
  { src: '/exhibitions/6.jpeg', caption: 'Diversity season 6', year: '2025' },
];
