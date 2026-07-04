import { motion } from "framer-motion";
import { ArrowUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CTASectionProps {
  onScrollToUpload: () => void;
}

export default function CTASection({ onScrollToUpload }: CTASectionProps) {
  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-accent/40 via-card to-accent/20 p-10 text-center sm:p-14"
        >
          {/* Glow effect */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-80 rounded-full bg-primary/10 blur-3xl animate-pulse-glow" />

          <div className="relative z-10">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
              Ready to Remove
              <br />
              <span className="text-primary">Your Background?</span>
            </h2>
            <p className="mt-4 text-muted-foreground max-w-md mx-auto">
              Upload your image now and see the magic happen. It only takes a few seconds.
            </p>
            <Button
              onClick={onScrollToUpload}
              size="lg"
              className="mt-8 gap-2 px-8 text-base"
            >
              <ArrowUp className="h-4 w-4" />
              Get Started Free
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
