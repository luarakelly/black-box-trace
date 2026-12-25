/**
 * The quick tour's stops, in the order it visits them. The 3D desk's tour bar (components/desk) and the
 * home page's pictures (components/home/DeskHero) both say these words: change them here. `href` is where the
 * home page's "More" goes. The pictures are public/desk/views/{evening,day}-<id>[-tall].webp;
 * "hello" has none, it is drawn by components/home/Hello.
 */
export const TOUR = [
  { id: "hello", name: "Nice to meet you", text: "I'm Luara Silva, a full-stack developer based in Finland. Open to work.", href: "/portfolio" },
  { id: "notes", name: "How I work", text: "First the smallest version that helps, then a demo every week, then a clear handover.", href: "/portfolio#services" },
  { id: "project", name: "A project", text: "A website for a car garage, with services, booking and contact on one page. A design proposal.", href: "/portfolio#work" },
  { id: "prices", name: "Services and prices", text: "Three packages, from €1,299.", href: "/portfolio#prices" },
  { id: "about", name: "About me", text: "Full-stack developer and software engineering student in Helsinki, with a past in the lab.", href: "/portfolio#about" },
  { id: "contact", name: "Leave a message", text: "Say what you need, or write it. I answer by email.", href: "#contact" },
];
