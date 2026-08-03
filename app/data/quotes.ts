export type Quote = {
  id: number;
  text: string;
  author: string;
};

export const QUOTES: Quote[] = [
  {
    id: 1,
    text: "You can't always control what goes on outside, but you can always control what goes on inside.",
    author: "Wayne Dyer",
  },
  {
    id: 2,
    text: "Almost everything will work again if you unplug it for a few minutes, including you.",
    author: "Anne Lamott",
  },
  {
    id: 3,
    text: "You don't have to control your thoughts. You just have to stop letting them control you.",
    author: "Dan Millman",
  },
  {
    id: 4,
    text: "This is your reminder that healing isn't linear, and that's okay.",
    author: "Unknown",
  },
  {
    id: 5,
    text: "Feelings are just visitors. Let them come and go.",
    author: "Mooji",
  },
  {
    id: 6,
    text: "Small steps every day add up to big changes over time.",
    author: "Unknown",
  },
  {
    id: 7,
    text: "You are allowed to be both a masterpiece and a work in progress.",
    author: "Sophia Bush",
  },
];

export function getQuoteForToday(): Quote {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      86400000
  );
  return QUOTES[dayOfYear % QUOTES.length];
}
