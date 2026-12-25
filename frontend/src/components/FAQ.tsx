import { motion } from "framer-motion";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What image formats are supported?",
    a: "We support PNG, JPG, and WebP formats for upload. You can export your result as PNG (with transparency), WebP, or JPG (with a custom background color).",
  },
  {
    q: "What's the maximum file size?",
    a: "The maximum upload size is 10MB. For best results, we recommend images under 5MB with good resolution.",
  },
  {
    q: "How accurate is the background removal?",
    a: "It uses the U²-Net model, which works best on photos with a clear main subject. Hair, fur, glass and low-contrast edges can be harder. Use the threshold and feather controls to fine-tune those cases.",
  },
  {
    q: "Are my images stored on your servers?",
    a: "Yes, temporarily. The original and the result are saved on the server so they can be displayed and downloaded. In the default setup they are deleted automatically after 24 hours, and they are never sent to a third party.",
  },
  {
    q: "Can I adjust the result after processing?",
    a: "Yes! Use the threshold and feather sliders to refine edge detection, then hit Reprocess. You can also preview results on different backgrounds before downloading.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            FAQ
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Common Questions
          </h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-card/60 px-5 py-4 text-left transition-all duration-200 hover:bg-card hover:border-primary/20"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-medium text-foreground pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <motion.div
                  initial={false}
                  animate={{
                    height: isOpen ? "auto" : 0,
                    opacity: isOpen ? 1 : 0,
                  }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pt-2 pb-4 text-sm leading-relaxed text-muted-foreground">
                    {faq.a}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
