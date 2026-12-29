import { useState, useEffect, useRef } from "react";
import { tabooList } from "../lib/data/tabooList";
import {
  generateSVG,
  generateMultipleSVGs,
} from "../lib/renderers/cardRenderer";
import { parseCustomCard } from "../lib/utils/customCard";
import { pairWords } from "../lib/utils/wordPairing";
import type { CustomCard, TabooCard, TabooWord } from "../types/taboo";

const buildCards = (words: TabooWord[], idPrefix: string): TabooCard[] =>
  pairWords(words).map(([top, bottom], i) => ({
    id: `${idPrefix}-${Date.now()}-${i}`,
    top,
    bottom,
    createdAt: new Date(),
  }));

interface UseCardGenerationProps {
  selectedCategory: string;
}

export function useCardGeneration({
  selectedCategory,
}: UseCardGenerationProps) {
  const [output, setOutput] = useState<string>("");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [generatedCards, setGeneratedCards] = useState<string[]>([]);

  // Only the most recent request may update the page, so a slow batch can't
  // replace a card made after it
  const latestRun = useRef(0);

  // Filter cards by category
  const filteredCards = tabooList.filter(
    (card) => card.category === selectedCategory,
  );

  // Generate cards when category changes or on initial load
  useEffect(() => {
    const run = ++latestRun.current;

    const generateCards = async () => {
      if (filteredCards.length < 2) return;

      const pairs = buildCards(filteredCards, selectedCategory);
      if (pairs.length === 0) return;

      // Generate the first card individually so it appears immediately and
      // warms the font/image cache before the parallel batch below.
      const firstSvg = await generateSVG(pairs[0], {
        category: selectedCategory,
      });
      if (run !== latestRun.current) return;
      setOutput(firstSvg);
      setGeneratedCards([firstSvg]);
      setCurrentCardIndex(0);

      if (pairs.length > 1) {
        const rest = await generateMultipleSVGs(pairs.slice(1), {
          category: selectedCategory,
        });
        if (run !== latestRun.current) return;
        setGeneratedCards([firstSvg, ...rest]);
      }
    };

    generateCards();
    // filteredCards is derived from selectedCategory, so it only needs to
    // re-run when the category changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  // Shuffle cards in the current category
  const shuffleCards = async () => {
    const shuffled = [...filteredCards].sort(() => Math.random() - 0.5);

    // Always generate all possible pairs for carousel from shuffled cards
    const pairs = buildCards(shuffled, "shuffle");

    if (pairs.length > 0) {
      const run = ++latestRun.current;
      const svgs = await generateMultipleSVGs(pairs, {
        category: selectedCategory,
      });
      if (run !== latestRun.current) return;
      setGeneratedCards(svgs);
      setOutput(svgs[0]);
      setCurrentCardIndex(0);
    }
  };

  // Generate custom card
  const generateCustomCard = async (customCard: CustomCard) => {
    const [top, bottom] = parseCustomCard(customCard, selectedCategory);
    const run = ++latestRun.current;

    const svg = await generateSVG(
      { id: `custom-${Date.now()}`, top, bottom, createdAt: new Date() },
      { category: selectedCategory },
    );
    if (run !== latestRun.current) return;

    setOutput(svg);
    setCurrentCardIndex(0);
    setGeneratedCards([svg]);
  };

  // Carousel navigation
  const navigateCarousel = (direction: "prev" | "next") => {
    if (generatedCards.length === 0) return;

    if (direction === "prev") {
      setCurrentCardIndex(
        (prev) => (prev - 1 + generatedCards.length) % generatedCards.length,
      );
    } else {
      setCurrentCardIndex((prev) => (prev + 1) % generatedCards.length);
    }
  };

  // Update displayed card when index changes
  useEffect(() => {
    if (generatedCards.length > 0) {
      setOutput(generatedCards[currentCardIndex]);
    }
  }, [currentCardIndex, generatedCards]);

  // Export functions
  const exportSVG = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "taboo-cards.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPNG = async () => {
    if (!output) return;

    // Ensure page fonts are loaded before rendering
    await document.fonts.ready;

    // Create canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 300 DPI for print quality: 610x910 SVG * (300/96)
    canvas.width = 1906;
    canvas.height = 2844;

    // Create image from SVG
    const img = new Image();
    const svg = new Blob([output], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svg);

    img.onload = () => {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      setTimeout(() => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          if (blob) {
            const pngUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = pngUrl;
            a.download = "taboo-cards.png";
            a.click();
            URL.revokeObjectURL(pngUrl);
          }
          URL.revokeObjectURL(url);
        }, "image/png");
      }, 800);
    };

    img.onerror = () => {
      console.error("Failed to load SVG for PNG export");
      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  return {
    output,
    currentCardIndex,
    generatedCards,
    filteredCards,
    shuffleCards,
    generateCustomCard,
    navigateCarousel,
    exportSVG,
    exportPNG,
  };
}
