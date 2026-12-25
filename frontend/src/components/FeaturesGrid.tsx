import { motion } from "framer-motion";
import { Zap, Shield, Palette, Layers, SlidersHorizontal, Clock } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Fast Results",
    description: "Most images are processed in a few seconds, depending on image size and server hardware.",
  },
  {
    icon: Shield,
    title: "No Third Parties",
    description: "Images are processed by the app's own model. They are never sent to an external AI service.",
  },
  {
    icon: Palette,
    title: "Custom Backgrounds",
    description: "Preview results on any color, checkerboard, or custom background.",
  },
  {
    icon: SlidersHorizontal,
    title: "Fine-Tune Controls",
    description: "Adjust threshold and feather for pixel-perfect edge detection.",
  },
  {
    icon: Layers,
    title: "Multiple Formats",
    description: "Export as PNG with transparency, WebP, or JPG with custom background.",
  },
  {
    icon: Clock,
    title: "Session History",
    description: "Quickly revisit your recent results without re-uploading.",
  },
];

export default function FeaturesGrid() {
  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            Powerful Features
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Everything You Need
          </h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Professional-grade tools in a simple, beautiful interface.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="group rounded-2xl border border-border bg-card/60 p-6 transition-all duration-300 hover:bg-card hover:border-primary/20 hover:shadow-[0_0_30px_-10px_hsl(var(--glow)/0.15)]"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/50 transition-colors group-hover:bg-primary/15">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-base font-semibold text-foreground mb-1.5">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
