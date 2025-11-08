import Quiz from "../models/Quiz.js";
import { openai } from "../utils/openaiClient.js";

// 3️⃣ Quiz aur Worksheet banana
export const generateQuiz = async (req, res) => {
  try {
    const teacher = req.teacher;
    const { topic } = req.body;

    const prompt = `
Create 5 multiple-choice quiz questions on "${topic}" with 4 options and correct answers.
Return JSON only:
[
  { "question": "", "options": ["","",...], "answer": "" }
]
`;

    const completion = await openai.chat.completions.create({
      model: "o3-mini",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 800, // ✅ fixed
      temperature: 0.5
    });

    const text = completion.choices[0].message.content;
    const match = text.match(/\[.*\]/s);
    const questions = match ? JSON.parse(match[0]) : [];

    const quiz = await Quiz.create({ teacherId: teacher._id, topic, questions });
    res.status(200).json(quiz);
  } catch (err) {
    res.status(500).json({ error: "Quiz generation failed" });
  }
};
