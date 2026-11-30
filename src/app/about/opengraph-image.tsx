import { OG_SIZE, ogCard } from "../og";

export const alt = "How Vouchfolio works";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard("An answer is only as good", "as its source.", "How Vouchfolio checks every sentence");
}
