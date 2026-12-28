/** The words of the sample story. One entry for each dot, in the same order as demo.dots in home.ts. */
export const demoStory = {
  steps: [
    {
      action: "asks",
      message: "Hi, this is Meera. Can you make a 1 kg eggless chocolate cake for Saturday, 5 pm?",
      next: "Let the AI answer",
    },
    {
      action: "answers",
      message: "Yes, Meera, we can make it. I am saving your order for Saturday, 5 pm.",
      next: "Save the order",
    },
    {
      action: "has a new line",
      order: [
        { label: "Name", value: "Meera" },
        { label: "Cake", value: "Eggless chocolate, 1 kg" },
        { label: "Pick up", value: "Saturday, 5 pm" },
      ],
      next: "Tell the owner",
    },
    {
      action: "gets a message",
      message: "New order from Meera: 1 kg eggless chocolate cake, Saturday, 5 pm. It is in your order book.",
      next: "Start again",
    },
  ],
  back: "Back",
  /** Read out by screen readers at each step. */
  progress: (step: number, total: number) => `Step ${step} of ${total}.`,
};

export type DemoStep = (typeof demoStory.steps)[number];
