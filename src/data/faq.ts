export const faq = [
  { title: 'Planning', items: [
    ['When should we bring you in?', 'As early as you can. We start by working out the clinical and technical needs of each theatre. Then we draw up the layout, cabling plan and equipment schedule.'],
    ['Do you work on new hospitals and existing theatres?', 'Yes, both. We plan theatres for new hospitals and upgrade theatres that are already in use.'],
    ['What is digital theatre integration?', 'It connects the cameras, imaging equipment and displays in a theatre, so staff can choose what appears on each screen. The video runs over a network, which takes fewer cables and devices.'],
    ['Which areas do you cover?', 'We work across Southern Africa. Our head office is in Durbanville, Cape Town.'],
  ] },
  { title: 'Theatre systems', items: [
    ['What does a theatre control panel do?', 'It puts controls such as lights, temperature, calls and alarms on one touch screen. The Alex DCP has a 32 inch screen and a built-in digital clock.'],
    ['How is the Alex DCP mounted?', 'There are two versions. The recessed one sits flush in the theatre wall. The surface mount one is fixed to the wall and has gas and electrical sockets.'],
    ['Can people outside the theatre see the video?', 'Yes. Barco Nexxis sends video and sound between theatres, or to another room such as an auditorium for teaching.'],
    ['What do the SynClock clocks show?', 'The time, date, location and temperature. The large clocks come in 24 to 75 inch and the ward clock is 7 inch. SynClock Call also shows theatre calls from the Alex DCP.'],
  ] },
  { title: 'Displays', items: [
    ['Why not use an ordinary computer monitor?', 'Ordinary monitors tend to lose brightness as they age. Medical displays keep theirs steady and check their own calibration, so images stay consistent.'],
    ['Which type of display do I need?', 'Diagnostic displays are for radiologists reading images to make a diagnosis. Surgical displays show live video in theatre. Clinical review displays are for staff who look at images outside the reading room.'],
    ['What is DICOM calibration?', 'DICOM is the standard for medical images, and part of it sets how shades of grey should look on a screen. Calibrating to it keeps images consistent from one display to the next and makes small details easier to see.'],
    ['How do I keep a display calibrated?', 'Barco’s QAWeb software calibrates the display to Barco’s recommended settings. The display needs a USB cable to the workstation.'],
    ['How long is the warranty?', 'Medical displays usually have a warranty of three to five years. It depends on the model, so ask us when you enquire.'],
  ] },
  { title: 'Enquiries and service', items: [
    ['Where can I find the specifications?', 'Choose Spec sheet next to the product to ask us for it.'],
    ['How do I ask about a product?', 'Choose Enquire next to the product or on its page, or go to Contact us and pick it from the product list.'],
    ['Do you service panels that are already installed?', 'Yes. Send us the hospital, the theatre number and a short description of the problem.'],
  ] },
] as { title: string; items: [string, string][] }[];

/** Placeholder questions for the product pages. Answers use facts from Ican's own pages and specifications; Ican still has to approve them. */
export const productFaq: Record<'alex-dcp' | 'ally' | 'synclock', [string, string][]> = {
  'alex-dcp': [
    ['What does the Alex DCP control?', 'Theatre controls such as lights, temperature, calls and alarms, on one 32 inch touch screen. It also has a built-in digital clock.'],
    ['Should I choose recessed or surface mount?', 'The recessed version sits flush in the theatre wall. The surface mount version is fixed to the wall and has gas and electrical sockets, so choose it if you need those on the panel.'],
    ['Does it work with SynClock?', 'Yes. It sends calls for the next patient, soil and tearoom to SynClock Call, a 7 inch wall clock.'],
    ['Can it be fitted in a theatre that is already in use?', 'We upgrade existing theatres as well as plan new ones. Tell us about the theatre and we will work out what it needs.'],
    ['What do I do if an installed panel has a problem?', 'Send us the hospital, the theatre number and a short description of the problem.'],
  ],
  ally: [
    ['What does Ally control?', 'Lighting, temperature, audio and the door lock, from one upright touch screen. Staff can also make an emergency call or a code blue call.'],
    ['Does the screen work with gloves?', 'Yes. Staff can use the touch screen with gloves on.'],
    ['What can Ally do with video?', 'It shows live video and sends it to other screens. It also handles capture, streaming and video conferencing.'],
    ['What else can it show?', 'PACS images, a whiteboard and surgical timers, as well as the time, date and temperature.'],
    ['How much wall space does it need?', 'Ally is 1379 mm high, 750 mm wide and 100 mm deep, and weighs 50 kg. It is mounted on the wall inside the theatre.'],
    ['How is it different from the Alex DCP?', 'Ally has a larger screen, 49.5 inch against 32 inch, and adds video. The Alex DCP can be recessed in the wall, and its surface mount version has gas and electrical sockets.'],
  ],
  synclock: [
    ['What do the clocks show?', 'The time, date, location and temperature. SynClock Call also shows calls from the theatre.'],
    ['Which version do I need?', 'Large format, from 24 to 75 inch, is for larger spaces such as a reception. Ward is 7 inch, for wards and waiting areas. Call is also 7 inch, and adds the theatre calls.'],
    ['Do all the clocks show the same time?', 'Yes. All three versions are synchronised, so the time matches from one clock to the next.'],
    ['Which calls does SynClock Call show?', 'Calls for the next patient, soil and tearoom. They come from the Alex DCP in the theatre.'],
    ['Do I need an Alex DCP to use SynClock?', 'Only for the theatre calls. Large format and Ward work without one.'],
  ],
};
