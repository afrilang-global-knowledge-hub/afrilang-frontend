"use client";

import React from "react";
import { LevelBlockCard, LevelBlockData, LevelCardProps } from "./LevelBlockCard";

export const LEVEL_THREE_DEFAULT: LevelBlockData = {
  id: "",
  orderLabel: "02",
  title: "Alphabet & Pronunciation",
  subtitle: "Learn Hausa sounds and writing patterns.",
  status: "Published",
  culturalGem: {
    title: "Cultural gem",
    quote: "“Ndewo” is more than hello.",
    added: false,
    gemTitle: "“Ndewo” is more than hello.",
  },
  units: [],
};

const LevelThree: React.FC<
  Omit<LevelCardProps, "level"> & { level?: LevelBlockData }
> = ({ level = LEVEL_THREE_DEFAULT, ...props }) => {
  return <LevelBlockCard level={level} {...props} />;
};

export default LevelThree;
