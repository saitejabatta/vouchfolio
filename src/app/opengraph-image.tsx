import { OG_SIZE, ogCard } from "./og";

export const alt = "Vouchfolio: Sai Teja Batta builds machine learning that can show its work";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard("Machine learning that can", "show its work.", "Sai Teja Batta, Machine Learning Engineer, Seattle");
}
