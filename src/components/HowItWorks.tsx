import { motion } from "framer-motion";
import { Upload, Wand2, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Your Image",
    description: "Drag & drop or click to upload any PNG, JPG, or WebP image up to 10MB.",
  },
  {
    icon: Wand2,
    step: "02",
    title: "AI Removes Background",
    description: "Our AI analyzes your image and precisely removes the background in seconds.",
  },
  {
    icon: Download,
    step: "03",
    title: "Download Result",
    description: "Fine-tune with controls, preview on any background, and export in your preferred format.",
  },
];

export default function HowItWorks() {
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
            Simple Process
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Three simple steps to transform your images. No design skills needed.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-3">
          {steps.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="group relative rounded-2xl border border-border bg-card p-7 transition-all duration-300 hover:border-primary/30 hover:glow-border-active"
            >
              {/* Step number watermark */}
              <span className="absolute top-4 right-5 font-display text-5xl font-bold text-muted/50 select-none">
                {item.step}
              </span>

              <div className="relative z-10">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/60 transition-colors group-hover:bg-primary/15">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>

              {/* Connector line (not on last) */}
              {i < steps.length - 1 && (
                <div className="hidden sm:block absolute top-1/2 -right-3 w-6 border-t border-dashed border-border z-0" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
