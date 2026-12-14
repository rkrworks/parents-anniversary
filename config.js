/**
 * ============================================================================
 *  ANNIVERSARY PAGE CONFIGURATION
 *  Edit any of the fields below to personalize names, year, message, and photo.
 *  To swap the photo, replace the file at ./assets/parents.jpg (or update photoSrc).
 * ============================================================================
 */
window.ANNIVERSARY_CONFIG = {
  // Set a number (e.g. 25) to show "Celebrating 25 Years Together",
  // or leave as null / "" to show "Happy Anniversary".
  anniversaryYears: null,

  // Custom eyebrow override (leave "" to auto-generate from anniversaryYears).
  eyebrowText: "",

  // Parents' names shown in the main heading ("Happy Anniversary, ...").
  parentsNames: "Mom & Dad",

  // Path to your parents' photo (replace ./assets/parents.jpg when ready).
  photoSrc: "./assets/parents.jpg",
  photoAlt: "Portrait of Mom and Dad together",

  // Heartfelt letter card content
  letterSalutation: "Dear Mom & Dad,",
  letterParagraphs: [
    "Every year together writes a quieter, deeper kind of love story—one built not just on big milestones, but on a thousand ordinary mornings, shared laughter across the table, and the steady way you have always stood beside each other.",
    "Thank you for turning our house into a warm, welcoming home, and for teaching us by example what patience, kindness, and lifelong partnership truly look like.",
    "May the years ahead bring you unhurried mornings, good health, new memories to treasure, and every bit of joy you have so generously given to all of us."
  ],
  letterClosing: "With endless gratitude and love,",

  // Interactive celebration button & bonus blessing revealed on click
  toastButtonLabel: "Send a Toast",
  toastCelebratedLabel: "Raise Another Glass",
  bonusQuote:
    "Here is to the love that built our home, the laughter that fills it, and all the bright years still waiting ahead of you.",
  bonusSubnote: "Cheers to the two of you — today and always.",

  // Minimal footer sign-off and date
  signOff: "With all our love — Your Family",
  dateLabel: "December 14, 2026"
};
