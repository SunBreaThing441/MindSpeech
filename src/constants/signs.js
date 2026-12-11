export const SIGN_WORDS = [
  "Hello",
  "Thank you",
  "Please",
  "Water",
  "Thirsty",
  "Finished",
];

export const WORD_TO_LABEL = {
  Hello: "hello",
  "Thank you": "thankyou",
  Please: "please",
  Water: "water",
  Thirsty: "thirsty",
  Finished: "finish",
};

export const LABEL_TO_WORD = Object.fromEntries(
  Object.entries(WORD_TO_LABEL).map(([word, label]) => [label, word])
);

export const SIGN_REFERENCE = {
  Hello: "Flat hand, palm out, near forehead — wave it forward like a salute.",
  "Thank you": "Fingers touch your chin, palm up, move hand forward and down.",
  Please: "Flat hand on chest, palm in, circle it gently.",
  Water: "Thumb, index and middle finger form a 'W', tap once near your chin.",
  Thirsty: "Index finger traces a line down your throat, top to bottom.",
  Finished: "Both hands open near your chest, palms in, flip outward to palms-down.",
};
