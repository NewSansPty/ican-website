export const contact = {
  phone: '+27 21 001 4226',
  phoneHref: 'tel:+27210014226',
  email: 'info@ican-automation.co.za',
  address: '14 Durbanville Avenue Service Road, Valmary Park, Durbanville, Cape Town, 7530',
  mapHref: 'https://www.google.com/maps/search/?api=1&query=14+Durbanville+Avenue+Service+Road+Valmary+Park+Durbanville+Cape+Town+7530',
  linkedin: 'https://www.linkedin.com/company/ican-automation',
};

/** Where the three logos in the footer lead, as on ican.co.za. Its B-BBEE address no longer works and its ISO link was for ISO 9001. */
export const marks = {
  iso: 'https://www.iso.org/iso-13485-medical-devices.html',
  bbbee: 'https://www.thedtic.gov.za/financial-and-non-financial-support/b-bbee/',
  barco: 'https://www.barco.com/en/markets/Healthcare',
};

/** Main menu. The footer uses the same list, in the same order. */
export const nav = [
  { label: 'Theatre systems', href: '/theatre-systems' },
  { label: 'Displays', href: '/displays' },
  { label: 'Projects', href: '/projects' },
  { label: 'FAQs', href: '/faq' },
];

/** Placeholder list agreed with Erwin on 31 December 2026. Ican to confirm. */
export const services = ['Installation', 'Maintenance', 'Repair', 'Display calibration', 'Training'];

export const documents = {
  certificates: [
    { name: 'ISO 13485:2016', text: 'Quality management for medical devices, certified by SANCERT.', file: undefined, ask: 'iso-13485' },
    { name: 'B-BBEE Level 2', text: 'Broad-based black economic empowerment.', file: undefined, ask: 'b-bbee' },
  ],
  paia: [
    { name: 'PAIA manual, Ican Automation', text: 'What records we hold and how to ask for them.', file: '/documents/paia-manual-ican-automation.pdf' },
    { name: 'PAIA manual, Ican ICT', text: 'What records we hold and how to ask for them.', file: '/documents/paia-manual-ican-ict.pdf' },
    { name: 'Form 02', text: 'Request for access to a record.', file: '/documents/form-02-request-for-access-to-record.pdf' },
    { name: 'Form 03', text: 'Outcome of a request and fees payable.', file: '/documents/form-03-outcome-of-request-and-of-fees-payable.pdf' },
  ],
};
