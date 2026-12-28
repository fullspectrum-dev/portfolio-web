export type Audience = "local" | "startup";

export const hero = {
  headline: "I add AI to your business, so you save time.",
  fieldLabel: "Type your business name",
  button: "Draw my kolam",
  line: "Every business has many dots. I connect them with one line.",
  save: "Save picture",
  send: "Send it to me on WhatsApp",
};

export const doors: Record<
  Audience,
  { door: string; points: string[]; button: string; action: "chat" | "call" }
> = {
  local: {
    door: "I run a local business",
    points: [
      "Answer customer questions on WhatsApp, day and night.",
      "Take bookings and orders without a phone call.",
      "Get a website that opens fast on every phone.",
    ],
    button: "Chat on WhatsApp",
    action: "chat",
  },
  startup: {
    door: "I run a startup",
    points: [
      "Add an AI agent to the product you already have.",
      "Build a first version: web, mobile and backend.",
      "Try a working demo while the work is going on.",
    ],
    button: "Book a call",
    action: "call",
  },
};

/** Read by screen readers only. */
export const doorsHeading = "Choose your door";

export const demo = {
  heading: "Watch one message do the work",
  note: "This is a sample, not a real customer.",
  dots: ["Customer", "AI", "Order book", "Owner"],
};

export const steps = {
  heading: "How we work",
  items: [
    { title: "We talk.", text: "You tell me the problem in your own words." },
    { title: "You get a plan", text: "with the work, the time and the price. I start after you say yes." },
    { title: "I build.", text: "You get a link and can watch the work grow." },
    { title: "I take care of it,", text: "with a monthly plan if you want one." },
  ],
};

export const contact = {
  heading: "Tell me your business requirement",
  name: "Your name",
  business: "What is your business?",
  businessHint: "For example: sweet shop in Patna, or an app for schools.",
  needs: "What do you need?",
  needsHint: "Choose one or more.",
  needsList: [
    "Answer customers on WhatsApp",
    "Take bookings and orders",
    "Reminders, reports and data entry",
    "AI in my website or product",
    "A new website or mobile app",
    "Social media and data reports",
    "I am not sure yet",
  ],
  when: "When do you want to start?",
  whenList: ["Now", "This month", "In 1 to 3 months", "I only have a question"],
  details: "Tell me more, if you like",
  detailsHint: "What takes most of your time today? Do you have a website or an app already?",
  button: "Send on WhatsApp",
  note: "This opens WhatsApp. Nothing is saved on this site.",
  errors: {
    name: "Please write your name.",
    business: "Please write what your business does.",
    needs: "Please choose one or more.",
    when: "Please choose one.",
  },
};

export const notFound = {
  text: "This line goes nowhere.",
  link: "Go back home.",
};
