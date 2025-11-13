import React from "react";

export default function Header() {
  return (
    <header className="flex items-center p-4 shadow-md bg-white">
      <img src="/bull_logo.png" alt="Project Bullzye Logo" className="h-12 w-auto mr-3" />
      <h1 className="text-2xl font-bold text-orange-600">PROJECT BULLZYE</h1>
    </header>
  );
}
