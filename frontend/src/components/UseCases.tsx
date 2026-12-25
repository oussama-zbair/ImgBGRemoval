import { motion } from "framer-motion";
import {
  ShoppingBag,
  Instagram,
  Presentation,
  Palette,
  Store,
  Globe,
} from "lucide-react";

const useCases = [
  {
    icon: ShoppingBag,
    title: "E-Commerce",
    description: "Product photos on clean white or custom backgrounds, ready for your shop.",
  },
  {
    icon: Instagram,
    title: "Social Media",
    description: "Create stunning posts, stories, and profile pictures that stand out in any feed.",
  },
  {
    icon: Presentation,
    title: "Presentations",
    description: "Professional slides with clean subject cutouts for impactful business presentations.",
  },
  {
    icon: Palette,
    title: "Graphic Design",
    description: "Extract subjects for composites, collages, and creative artwork effortlessly.",
  },
  {
    icon: Store,
    title: "Marketplaces",
    description: "Cutouts that make it easier to meet marketplace photo guidelines such as plain backgrounds.",
  },
  {
    icon: Globe,
    title: "Web Design",
    description: "Hero images, team photos, and assets with transparent backgrounds for any layout.",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

export default function UseCases() {
  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="mb-14 text-center"
        >
          <span className="mb-3 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Use Cases
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Built for <span className="text-primary">every workflow</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Whether you're selling products or creating content, background removal fits right in.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {useCases.map((uc) => {
            const Icon = uc.icon;
            return (
              <motion.div
                key={uc.title}
                variants={item}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
              >
                {/* Gradient hover effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="relative">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mb-1.5 font-display text-lg font-semibold text-foreground">
                    {uc.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {uc.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
