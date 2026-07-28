import { SkinQuiz } from "../../components/quiz/SkinQuiz";

export const metadata = {
  title: "Descubre tu tipo de piel | Jigott",
  description: "Realiza nuestro quiz ilustrativo y descubre la rutina perfecta para ti.",
};

export default function QuizPage() {
  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#f9f9f9" }}>
      <SkinQuiz />
    </main>
  );
}
