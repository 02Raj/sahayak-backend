import Lesson from "../models/Lesson.js";
import { openai } from "../utils/openaiClient.js";

export const generateLessonPlan = async (req, res) => {
  try {
    const teacher = req.teacher;
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ error: "Topic required" });

    const prompt = `
Create a clear lesson plan on "${topic}" for grade 6 students in India.
Include: Explanation, 2 examples, 1 activity, and 2 exercises with answers.
`;

    const completion = await openai.chat.completions.create({
      model: "o3-mini",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 800,
      // temperature: 0.4
    });

    const content = completion.choices[0].message.content;
    const lesson = await Lesson.create({
      teacherId: teacher._id,
      topic,
      location: teacher.location,
      content
    });

    res.status(200).json(lesson);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lesson generation failed" });
  }
};

export const generateLocalizedLesson = async (req, res) => {
  try {
    const teacher = req.teacher;
    const { topic, location } = req.body;

    const region = location || teacher.location || "India";

    const prompt = `
Generate a culturally relevant lesson plan on "${topic}" for students in "${region}".
Include local festivals, food, dialects, or real-life analogies students relate to.
`;

    const completion = await openai.chat.completions.create({
      model: "o3-mini",
      messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 800,
      // temperature: 0.5
    });

    const content = completion.choices[0].message.content;
    const lesson = await Lesson.create({
      teacherId: teacher._id,
      topic,
      location: region,
      content
    });

    res.status(200).json(lesson);
  } catch (err) {
    res.status(500).json({ error: "Localized content generation failed" });
  }
};

