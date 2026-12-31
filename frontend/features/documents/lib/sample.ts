import { ReadingError } from "./reading-error";

export const SAMPLE_NAME = "Member Handbook.pdf";

export const SAMPLE_QUESTIONS = [
  "How long can I keep a power drill?",
  "What if I return a tool late?",
  "Do you deliver tools?",
  "Do I need training first?",
  "What should I bring to join?",
];

export async function downloadSample(): Promise<File> {
  const response = await fetch("/samples/member-handbook.pdf");
  if (!response.ok) throw new ReadingError("The sample couldn't be opened. Please try again.");
  return new File([await response.blob()], SAMPLE_NAME, { type: "application/pdf" });
}
