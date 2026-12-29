import { eur, PACKAGES } from "./plans";

/** The quick tour's stops, in the order it visits them: the words in the 3D desk's tour bar (components/desk). */
export const TOUR = [
  { id: "hello", name: "Nice to meet you", text: "I'm Luara Silva, a full-stack developer based in Finland. Open to work." },
  { id: "notes", name: "How I work", text: "First the smallest version that helps, then a demo every week, then a clear handover." },
  { id: "project", name: "A project", text: "A website for a car garage, with services, booking and contact on one page. A design proposal." },
  { id: "prices", name: "Services and prices", text: `Two basic services, from ${eur(PACKAGES[0].price)}, and everything you can add.` },
  { id: "about", name: "About me", text: "Full-stack developer and software engineering student in Helsinki, with a past in the lab." },
  { id: "contact", name: "Leave a message", text: "Say what you need, or write it. I answer by email." },
];
