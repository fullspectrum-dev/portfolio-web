export type ServiceGroup = {
  slug: string;
  name: string;
  note?: string;
  services: { name: string; text: string }[];
  whoFor: string;
  whatYouGet: string[];
  price: string;
};

export const servicesHeading = "What I can do for you";

export const serviceGroups: ServiceGroup[] = [
  {
    slug: "add-ai",
    name: "Add AI",
    note: "My main work",
    services: [
      { name: "AI agents", text: "They finish a full task, not just one step." },
      { name: "Automation", text: "For reminders, reports and data entry." },
      { name: "AI in your website", text: "Added to the website you already have." },
    ],
    whoFor: "Businesses that do the same small tasks again and again, and startups that want AI inside their product.",
    whatYouGet: [
      "An AI agent or automation that does one clear job",
      "A test with your own questions and data before it goes live",
      "A simple guide, so your staff can use it",
    ],
    price: "[YOUR PRICE]",
  },
  {
    slug: "build",
    name: "Build",
    services: [
      { name: "Websites", text: "They open fast on every phone." },
      { name: "Mobile apps", text: "For your customers or your staff." },
    ],
    whoFor: "Local businesses that need a good website, and startups that need a first version.",
    whatYouGet: [
      "A website or mobile app made for your business",
      "A link where you can watch the work grow",
      "A design that works on phone and computer",
    ],
    price: "[YOUR PRICE]",
  },
  {
    slug: "grow",
    name: "Grow",
    note: "Monthly plan",
    services: [
      { name: "Social media", text: "Posts planned and made for you." },
      { name: "Data analytics", text: "See what works, in simple reports." },
    ],
    whoFor: "Businesses that are open and running, and want help every month.",
    whatYouGet: [
      "Social media posts for your business",
      "A simple report of what is working",
      "One person to talk to about the next step",
    ],
    price: "[YOUR PRICE]",
  },
];
