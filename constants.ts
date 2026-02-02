
import { DailyMission, LessonType } from './types';

export const CURRICULUM: DailyMission[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const isBossDay = day % 7 === 0;

  return {
    day,
    theme: getTheme(day),
    storyLine: getStory(day),
    vocabBlock: { 
      words: ["helmet", "orbit", "gravity", "shuttle", "comet"], // Dynamic in real app
      duration: 60 
    },
    skillsBlock: {
      tasks: [
        { 
          id: `d${day}-t1`, 
          type: isBossDay ? LessonType.MOCK_EXAM : LessonType.READING, 
          title: isBossDay ? "Weekly Boss: KET Part 1-3" : "Scanning Signs", 
          description: "Understand short emails and notices.",
          content: {}, completed: false 
        },
        { 
          id: `d${day}-t2`, 
          type: LessonType.LISTENING, 
          title: "Audio Intercept", 
          description: "Pick out specific info from a space dialogue.",
          content: {}, completed: false 
        }
      ],
      duration: 90
    },
    reviewBlock: { duration: 30 }
  };
});

function getTheme(day: number) {
  if (day <= 7) return "Launch Base (Home & School)";
  if (day <= 14) return "Mars Colony (Food & Town)";
  if (day <= 21) return "Deep Space (Travel & Nature)";
  if (day <= 29) return "Alien Tech (Jobs & Health)";
  return "The Final Exam";
}

function getStory(day: number) {
  if (day === 1) return "You've been accepted to the Star Academy! Pack your bags.";
  if (day === 7) return "The Gatekeeper Robot blocks your way. Show your skills!";
  if (day === 30) return "The Ultimate Challenge: Reach the Core of English!";
  return "Exploring the next sector of the English Galaxy.";
}

export const RANKS = [
  { stars: 0, title: "Recruit" },
  { stars: 100, title: "Star Pilot" },
  { stars: 300, title: "Commander" },
  { stars: 600, title: "Legendary Captain" }
];
