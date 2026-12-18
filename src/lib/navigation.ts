export type NavigationLink = {
  label: string;
  href: string;
};

export const navigationLinks: readonly NavigationLink[] = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "/contact" },
];
