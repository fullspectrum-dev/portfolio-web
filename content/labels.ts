/** Small words used in menus, buttons and messages. */
export const labels = {
  menu: { services: "Services", work: "Work", contact: "Contact", whatsapp: "WhatsApp" },
  kolam: {
    full: (most: number) => `${most} letters at most`,
    saveFailed: "The picture did not save. Please try again.",
    drawn: (name: string) => `The kolam for ${name} is ready.`,
  },
  services: {
    open: "Open",
    close: "Close",
    more: (group: string) => `See ${group} in full`,
    whoFor: "Who it is for",
    whatYouGet: "What you get",
    price: "Starting price:",
    ask: (group: string) => `Ask about ${group}`,
    description:
      "Add AI to your business, build a website or mobile app, or grow with a monthly plan. See who each service is for and what you get.",
  },
  work: {
    problem: "Problem",
    built: "What I built",
    result: "Result",
    open: (project: string) => `Open ${project}`,
    next: "Next project",
    description: (name: string, what: string) => `${name}: ${what}. The problem, what I built and the result.`,
  },
};
