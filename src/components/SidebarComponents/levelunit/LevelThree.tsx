"use client";

import React from "react";
import { LevelBlockCard, LevelBlockData, LevelCardProps } from "./LevelTwo";

export const LEVEL_THREE_DEFAULT: LevelBlockData = {
  id: "lvl-2",
  orderLabel: "02",
  title: "Alphabet & Pronunciation",
  subtitle: "Learn Hausa sounds and writing patterns.",
  status: "Published",
  culturalGem: {
    title: "Cultural gem",
    quote: "“Ndewo” is more than hello.",
    added: false,
  },
  units: [
    {
      id: "unit-2-1",
      indexLabel: "2.1",
      title: "Vowel Sounds",
      mediaType: "Video",
      durationMinutes: 6,
      status: "Unpublished",
      checklist: { whatYoullLearn: false, unitGuide: false, drill: false },
    },
    {
      id: "unit-2-2",
      indexLabel: "2.1",
      title: "Consonants",
      mediaType: "Audio",
      durationMinutes: 9,
      status: "Published",
      checklist: { whatYoullLearn: false, unitGuide: false, drill: false },
    },
  ],
};

const LevelThree: React.FC<
  Omit<LevelCardProps, "level"> & { level?: LevelBlockData }
> = ({ level = LEVEL_THREE_DEFAULT, ...props }) => {
  return <LevelBlockCard level={level} {...props} />;
};

export default LevelThree;
