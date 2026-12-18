interface TextType {
  logoAlt: string;
  brandName: string;
  tagline: string;
  contactHeading: string;
  githubLabel: string;
  linkedinLabel: string;
}

export const text = {
  logoAlt: "Planning Poker logo",
  brandName: "Planning Poker",
  tagline:
    "Lightweight, real-time Scrum Poker to keep your planning fast and focused.",
  contactHeading: "Contact",
  githubLabel: "github.com/ambertaal",
  linkedinLabel: "linkedin.com/in/ambertaal/"
} as const satisfies TextType;
