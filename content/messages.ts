/** Ready messages that open in WhatsApp. */
export const messages = {
  hello: "Hi Sanjay, I saw your website. I want to know how AI can help my business.",
  call: "Hi Sanjay, I want to book a call with you. When are you free?",
  service: (group: string) => `Hi Sanjay, I saw "${group}" on your website. I want to know more.`,
  kolam: (name: string) =>
    `Hi Sanjay, I drew a kolam for my business, ${name}, on your website. I want to know how AI can help us.`,
};
