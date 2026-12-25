import { motion } from "framer-motion";
import type { IconType } from "react-icons";
import {
  SiDocker,
  SiFastapi,
  SiNumpy,
  SiOpencv,
  SiPython,
  SiPytorch,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiVite,
} from "react-icons/si";
import {
  Upload,
  Server,
  Brain,
  Layers,
  Download,
  ArrowRight,
  Zap,
} from "lucide-react";

const pipelineSteps = [
  {
    icon: Upload,
    title: "Image Upload",
    tech: "React + Fetch API",
    description: "The browser checks the file type (PNG, JPG, WebP) and size (max 10 MB), then sends the image to the API as multipart form data.",
    detail: "The server validates type and size again",
    color: "190 90% 55%",
  },
  {
    icon: Server,
    title: "FastAPI Backend",
    tech: "Python 3.12 + Uvicorn",
    description: "The API receives the upload, validates the parameters and runs the model. Requests are rate limited per IP address.",
    detail: "Model loaded once at startup, 20 requests per minute per IP",
    color: "150 60% 50%",
  },
  {
    icon: Brain,
    title: "AI Segmentation",
    tech: "PyTorch + U²-Net",
    description: "The U²-Net network predicts a mask of the main subject on a 320 x 320 version of your image.",
    detail: "Pretrained U²-Net weights, runs on CPU or CUDA",
    color: "280 70% 65%",
  },
  {
    icon: Layers,
    title: "Post-Processing",
    tech: "OpenCV + NumPy",
    description: "The mask is resized to the original image, thresholded, and optionally feathered with a Gaussian blur to soften edges.",
    detail: "Threshold and feather are adjustable in the UI",
    color: "40 90% 55%",
  },
  {
    icon: Download,
    title: "Result Delivery",
    tech: "Local disk or S3 + CloudFront",
    description: "The original and the result are stored, and the API returns their URLs for preview and download.",
    detail: "Output as PNG, WebP or JPG",
    color: "0 70% 60%",
  },
];

const techBadges: { label: string; Icon: IconType; color: string }[] = [
  { label: "React 18", Icon: SiReact, color: "#61DAFB" },
  { label: "TypeScript", Icon: SiTypescript, color: "#3178C6" },
  { label: "Vite", Icon: SiVite, color: "#646CFF" },
  { label: "Tailwind CSS", Icon: SiTailwindcss, color: "#06B6D4" },
  { label: "Python 3.12", Icon: SiPython, color: "#3776AB" },
  { label: "FastAPI", Icon: SiFastapi, color: "#009688" },
  { label: "PyTorch", Icon: SiPytorch, color: "#EE4C2C" },
  { label: "OpenCV", Icon: SiOpencv, color: "#5C3EE8" },
  { label: "NumPy", Icon: SiNumpy, color: "#4DABCF" },
  { label: "Docker", Icon: SiDocker, color: "#2496ED" },
];

const infraStats = [
  { icon: Brain, label: "Model", value: "U²-Net" },
  { icon: Layers, label: "Model Input", value: "320 x 320" },
  { icon: Upload, label: "Max Upload", value: "10 MB" },
  { icon: Zap, label: "Rate Limit", value: "20 / min" },
];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function TechArchitecture() {
  return (
    <section className="relative py-24 px-4 overflow-hidden">
      {/* Subtle grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="mb-6 text-center"
        >
          <span className="mb-3 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Under the Hood
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            How it <span className="text-primary glow-text">works</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            A FastAPI backend runs a PyTorch U²-Net model on CPU or GPU. Storage is local disk by default, with optional S3 and CloudFront. The backend ships with a Dockerfile.
          </p>
        </motion.div>

        {/* Tech badges */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mb-16 flex flex-wrap justify-center gap-2"
        >
          {techBadges.map((b) => (
            <span
              key={b.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <b.Icon className="h-4 w-4" style={{ color: b.color }} aria-hidden="true" />
              {b.label}
            </span>
          ))}
        </motion.div>

        {/* Pipeline steps */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="relative"
        >
          {/* Vertical connector line */}
          <div className="absolute left-[27px] top-8 bottom-8 hidden w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent md:left-1/2 md:block md:-translate-x-px" />

          <div className="space-y-6 md:space-y-0">
            {pipelineSteps.map((step, i) => {
              const Icon = step.icon;
              const isEven = i % 2 === 0;

              return (
                <motion.div
                  key={step.title}
                  variants={fadeUp}
                  className="relative md:flex md:items-center md:py-6"
                >
                  {/* Desktop layout: alternating sides */}
                  <div
                    className={`md:w-1/2 ${isEven ? "md:pr-12 md:text-right" : "md:pl-12 md:order-2 md:text-left"}`}
                  >
                    <div
                      className={`rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 ${
                        isEven ? "md:ml-auto md:mr-0" : "md:mr-auto md:ml-0"
                      } max-w-md`}
                    >
                      {/* Step number + icon row */}
                      <div className={`mb-3 flex items-center gap-3 ${isEven ? "md:flex-row-reverse" : ""}`}>
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            backgroundColor: `hsl(${step.color} / 0.12)`,
                            color: `hsl(${step.color})`,
                          }}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className={isEven ? "md:text-right" : ""}>
                          <p className="font-display text-base font-bold text-foreground">{step.title}</p>
                          <p
                            className="text-xs font-medium"
                            style={{ color: `hsl(${step.color})` }}
                          >
                            {step.tech}
                          </p>
                        </div>
                      </div>

                      <p className="mb-2 text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                      <p className="rounded-lg bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground/80">
                        {step.detail}
                      </p>
                    </div>
                  </div>

                  {/* Center dot (desktop) */}
                  <div className="absolute left-1/2 top-1/2 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 md:block">
                    <div
                      className="h-full w-full rounded-full border-2"
                      style={{
                        borderColor: `hsl(${step.color})`,
                        backgroundColor: `hsl(${step.color} / 0.25)`,
                        boxShadow: `0 0 12px hsl(${step.color} / 0.3)`,
                      }}
                    />
                  </div>

                  {/* Empty space for the other side (desktop) */}
                  <div className={`hidden md:block md:w-1/2 ${isEven ? "md:order-2" : ""}`} />

                  {/* Arrow between steps (mobile) */}
                  {i < pipelineSteps.length - 1 && (
                    <div className="flex justify-center py-2 text-muted-foreground/30 md:hidden">
                      <ArrowRight className="h-4 w-4 rotate-90" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Infrastructure stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {infraStats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="group rounded-2xl border border-border bg-card p-5 text-center transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="font-display text-lg font-bold text-foreground">{s.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
