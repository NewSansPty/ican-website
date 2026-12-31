export const provinces = ['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Northern Cape'] as const;
export interface Project { name: string; city: string; province: (typeof provinces)[number]; installed: string; image: string }

export const projects: Project[] = [
  { name: 'Netcare Christiaan Barnard Memorial', city: 'Cape Town', province: 'Western Cape', installed: '8x ViP Nexxis with 4K, robotics, uroscope and live conferencing', image: 'christiaan-barnard' },
  { name: 'Cintocare', city: 'Pretoria', province: 'Gauteng', installed: '5x Alex DCP, ConnectAnywhere cabling, SynClock', image: 'cintocare' },
  { name: 'Dr Pixley ka Isaka Seme Memorial', city: 'Durban', province: 'KwaZulu-Natal', installed: '7x Alex DCP, 7x ViP Nexxis with conferencing', image: 'pixley-ka-seme' },
  { name: 'Netcare Alberton', city: 'Alberton', province: 'Gauteng', installed: '8x ViP Nexxis with conferencing', image: 'netcare-alberton' },
  { name: 'Life Kingsbury', city: 'Cape Town', province: 'Western Cape', installed: 'SLiM AV for general and gynae surgery', image: 'life-kingsbury' },
  { name: 'Life Fourways', city: 'Johannesburg', province: 'Gauteng', installed: 'ViP Nexxis theatre dedicated to orthopaedics', image: 'life-fourways' },
  { name: 'Netcare Greenacres', city: 'Gqeberha', province: 'Eastern Cape', installed: '1x Alex DCP', image: 'netcare-greenacres' },
  { name: 'King Edward VIII Hospital', city: 'Durban', province: 'KwaZulu-Natal', installed: '7x ViP Nexxis with conferencing', image: 'king-edward' },
  { name: 'Lenmed Royal Hospital and Heart Centre', city: 'Kimberley', province: 'Northern Cape', installed: 'ViP Nexxis across multiple theatres', image: 'lenmed-royal' },
  { name: 'Zuid-Afrikaans Hospital', city: 'Pretoria', province: 'Gauteng', installed: '2x Alex DCP with ViP Nexxis for spinal surgery', image: 'zuid-afrikaans' },
  { name: 'Life St Dominic’s', city: 'East London', province: 'Eastern Cape', installed: '3x Alex DCP, ConnectAnywhere cabling', image: 'st-dominics' },
  { name: 'Netcare Pretoria East', city: 'Pretoria', province: 'Gauteng', installed: '8x ConnectAnywhere cabling', image: 'pretoria-east' },
  { name: 'Netcare Sunninghill', city: 'Johannesburg', province: 'Gauteng', installed: 'SLiM AV for cardiac theatre', image: 'sunninghill' },
  { name: 'Netcare Olivedale', city: 'Johannesburg', province: 'Gauteng', installed: 'SLiM AV for cardiac theatre', image: 'olivedale' },
  { name: 'Life Springs Parkland', city: 'Springs', province: 'Gauteng', installed: '2x Alex DCP, SLiM iP video routing', image: 'springs-parkland' },
  { name: 'Life Wilgers', city: 'Pretoria', province: 'Gauteng', installed: 'Alex DCP in the neuro theatre', image: 'life-wilgers' },
  { name: 'Netcare Akasia', city: 'Pretoria', province: 'Gauteng', installed: '2x SLiM iP Nexxis theatres', image: 'netcare-akasia' },
  { name: 'Hibiscus Hospital', city: 'Port Shepstone', province: 'KwaZulu-Natal', installed: 'ConnectAnywhere cabling', image: 'hibiscus' },
  { name: 'Tygerberg Hospital', city: 'Cape Town', province: 'Western Cape', installed: 'Paediatric digital theatre for the Carte Blanche Making a Difference Trust', image: 'tygerberg' },
];
