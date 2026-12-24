"use client";

import React from "react";
import { LevelBlockCard, LevelBlockData, LevelCardProps } from "./LevelBlockCard";

export const LEVEL_TWO_DEFAULT: LevelBlockData = {
  id: "",
  orderLabel: "01",
  title: "Greetings & Introductions",
  subtitle: "Essential greetings and introducing yourself.",
  status: "Published",
  culturalGem: {
    title: "Cultural gem",
    quote: "“Ndewo” is more than hello.",
    added: true,
  },
  units: [],
};

const LevelTwo: React.FC<Omit<LevelCardProps, "level"> & { level?: LevelBlockData }> = ({
  level = LEVEL_TWO_DEFAULT,
  ...props
}) => {
  return <LevelBlockCard level={level} {...props} />;
};

export default LevelTwo;
