import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Car, PawPrint, Image } from "lucide-react";
import CompareSlider from "./CompareSlider";

import humanBefore from "@/assets/human-before.jpg";
import humanAfter from "@/assets/human-after.png";
import carBefore from "@/assets/car-before.jpg";
import carAfter from "@/assets/car-after.png";
import logoBefore from "@/assets/logo-before.jpg";
import logoAfter from "@/assets/logo-after.png";
import animalBefore from "@/assets/animal-before.jpg";
import animalAfter from "@/assets/animal-after.png";

const categories = [
  {
    id: "human",
    label: "People",
    icon: User,
    before: humanBefore,
    after: humanAfter,
    description: "Perfect cutouts for portraits & headshots",
  },
  {
    id: "car",
    label: "Cars",
    icon: Car,
    before: carBefore,
    after: carAfter,
    description: "Precise edges on complex vehicle shapes",
  },
  {
    id: "logo",
    label: "Logos",
    icon: Image,
    before: logoBefore,
    after: logoAfter,
    description: "Clean extraction for brand assets",
  },
  {
    id: "animal",
    label: "Animals",
    icon: PawPrint,
    before: animalBefore,
    after: animalAfter,
    description: "Handles fur & fine details with ease",
  },
] as const;

export default function CategoryShowcase() {
  const [active, setActive] = useState(0);
  const cat = categories[active];

  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-5xl">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="mb-12 text-center"
        >
          <span className="mb-3 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Works on everything
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Any subject, <span className="text-primary">flawless results</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            From portraits to products — see the AI handle every category with stunning precision.
          </p>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ delay: 0.1 }}
          className="mb-8 flex justify-center"
        >
          <div className="inline-flex gap-2 rounded-2xl border border-border bg-surface/60 p-1.5 backdrop-blur-sm">
            {categories.map((c, i) => {
              const Icon = c.icon;
              const isActive = i === active;
              return (
                <button
                  key={c.id}
                  onClick={() => setActive(i)}
                  className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="category-pill"
                      className="absolute inset-0 rounded-xl bg-primary shadow-lg"
                      style={{ originY: "0px" }}
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{c.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Compare slider with animation */}
        <div className="mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
            >
              <CompareSlider
                beforeSrc={cat.before}
                afterSrc={cat.after}
                beforeLabel="Original"
                afterLabel="Background Removed"
                bgStyle="white"
              />
            </motion.div>
          </AnimatePresence>

          {/* Description */}
          <AnimatePresence mode="wait">
            <motion.p
              key={cat.id + "-desc"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-4 text-center text-sm text-muted-foreground"
            >
              {cat.description}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Thumbnail strip */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-8 flex justify-center gap-3"
        >
          {categories.map((c, i) => {
            const isActive = i === active;
            return (
              <button
                key={c.id + "-thumb"}
                onClick={() => setActive(i)}
                className={`group relative overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                  isActive
                    ? "border-primary shadow-lg shadow-primary/20 scale-105"
                    : "border-border/50 opacity-60 hover:opacity-90 hover:border-border"
                }`}
                style={{ width: 80, height: 56 }}
              >
                <img
                  src={c.before}
                  alt={c.label}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
                {isActive && (
                  <motion.div
                    layoutId="thumb-glow"
                    className="absolute inset-0 rounded-xl ring-2 ring-primary/40"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
              </button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
