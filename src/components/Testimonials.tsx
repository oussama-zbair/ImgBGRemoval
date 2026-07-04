import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah M.",
    role: "Product Designer",
    text: "This tool saved me hours of manual work. The edge detection is remarkably precise, even with complex hair details.",
    rating: 5,
  },
  {
    name: "James L.",
    role: "E-commerce Manager",
    text: "We process hundreds of product photos weekly. The batch-like workflow and instant results are game-changers for our team.",
    rating: 5,
  },
  {
    name: "Priya K.",
    role: "Content Creator",
    text: "The before/after slider and custom background preview make it so easy to see results instantly. Love the clean UI!",
    rating: 5,
  },
];

export default function Testimonials() {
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
            Testimonials
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Loved by Creators
          </h2>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: i * 0.12 }}
              className="rounded-2xl border border-border bg-card/60 p-6 flex flex-col"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-warning text-warning" />
                ))}
              </div>

              <p className="text-sm leading-relaxed text-foreground/85 flex-1">
                "{t.text}"
              </p>

              <div className="mt-5 pt-4 border-t border-border">
                <p className="text-sm font-semibold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
