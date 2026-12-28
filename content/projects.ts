export type Project = {
  slug: string;
  name: string;
  what: string;
  status: string;
  /** Full address like https://... Anything else is shown as plain text. */
  link: string;
  /** Path in /public, like "/work/shop.jpg". Best size: 4 wide by 5 high. Empty: the project's kolam is shown. */
  image: string;
  problem: string;
  built: string;
  result: string;
  /** true: only the name is shown in the list. No link and no page. */
  soon?: boolean;
};

export const projectsHeading = "Work you can open";

export const projects: Project[] = [
  {
    slug: "femxo",
    name: "Femxo",
    what: "Website for a company that helps local businesses in Bihar go digital",
    status: "Live",
    link: "https://www.femxo.in",
    image: "/work/femxo.jpg",
    problem:
      "Femxo works on distribution, business software and AI across the 38 districts of Bihar. That is a lot to explain. Dealers, partners and shop owners needed one place to understand it.",
    built:
      "A website that explains the company, its network across Bihar and its plan. Visitors can call to become a partner. Customers and staff have their own sign in links.",
    result:
      "The website is live. One page explains the business, the dealer network and the plan, step by step. Staff, dealers and partners share one sign in page.",
  },
  {
    slug: "khushi-aluminium",
    name: "Khushi Aluminium",
    what: "Hindi and English website for an aluminium and glass workshop in Gopalganj, Bihar",
    status: "Live",
    link: "https://khushi-aluminium.vercel.app",
    image: "/work/khushi-aluminium.jpg",
    problem:
      "Every window and door is made to size, so the shop needs a width and a height before it can start. Customers needed an easy way to see the work and send their size, in their own language.",
    built:
      "A website in Hindi and English, with a page for each service. A size form writes the WhatsApp message for the customer. They can also call, or open the way to the shop on a map.",
    result:
      "The website is live, with 50 real photos of windows, doors and the workshop. A customer can enter a size and open a ready WhatsApp message for the shop. If they do not know the size, they can still send it.",
  },
  {
    slug: "coming-soon",
    name: "Coming soon",
    what: "A new project is on the way",
    status: "",
    link: "",
    image: "",
    problem: "",
    built: "",
    result: "",
    soon: true,
  },
];

/** Projects that have their own page. */
export const openProjects = projects.filter((project) => !project.soon);
