import { useState } from "react";
import { motion } from "framer-motion";
import { FileImage, FileType, Image, Info } from "lucide-react";

const formats = [
  {
    id: "png",
    icon: FileImage,
    name: "PNG",
    ext: ".png",
    description: "Lossless with full transparency support. Best for graphics, logos, and overlays.",
    pros: ["Transparent background", "Lossless quality", "Wide compatibility"],
    best: "Logos & Graphics",
    color: "190 90% 55%",
  },
  {
    id: "webp",
    icon: Image,
    name: "WebP",
    ext: ".webp",
    description: "Modern format with transparency and superior compression. Ideal for web use.",
    pros: ["Smaller file size", "Transparency support", "Web optimized"],
    best: "Web & Apps",
    color: "150 60% 50%",
  },
  {
    id: "jpg",
    icon: FileType,
    name: "JPG",
    ext: ".jpg",
    description: "Universal format with custom background color fill. Great for photos and print.",
    pros: ["Smallest file size", "Universal support", "Custom bg color"],
    best: "Photos & Print",
    color: "40 90% 55%",
  },
];

export default function FormatSupport() {
  const [active, setActive] = useState(0);
  const fmt = formats[active];

  return (
    <section className="py-20 px-4">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="mb-14 text-center"
        >
          <span className="mb-3 inline-block rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Export Options
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Multiple <span className="text-primary">output formats</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Download in the format that fits your workflow — from transparent PNGs to compressed WebPs.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          {/* Format selector */}
          <div className="flex flex-row gap-2 md:flex-col">
            {formats.map((f, i) => {
              const Icon = f.icon;
              const isActive = i === active;
              return (
                <button
                  key={f.id}
                  onClick={() => setActive(i)}
                  className={`flex flex-1 items-center gap-3 rounded-xl border p-4 text-left transition-all duration-300 md:flex-initial ${
                    isActive
                      ? "border-primary/40 bg-primary/10 shadow-lg shadow-primary/5"
                      : "border-border bg-card hover:border-border/80 hover:bg-surface-hover"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="hidden md:block">
                    <p className={`text-sm font-semibold ${isActive ? "text-primary" : "text-foreground"}`}>
                      {f.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{f.ext}</p>
                  </div>
                  <span className="text-sm font-semibold md:hidden">{f.name}</span>
                </button>
              );
            })}
          </div>

          {/* Format detail */}
          <motion.div
            key={fmt.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-border bg-card p-6 md:p-8"
          >
            <div className="mb-4 flex items-center gap-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold"
                style={{
                  backgroundColor: `hsl(${fmt.color} / 0.15)`,
                  color: `hsl(${fmt.color})`,
                }}
              >
                {fmt.ext}
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">{fmt.name} Format</h3>
                <p className="text-sm text-muted-foreground">Best for: {fmt.best}</p>
              </div>
            </div>

            <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
              {fmt.description}
            </p>

            <div className="space-y-2.5">
              {fmt.pros.map((pro) => (
                <div key={pro} className="flex items-center gap-2.5">
                  <div
                    className="flex h-5 w-5 items-center justify-center rounded-full"
                    style={{ backgroundColor: `hsl(${fmt.color} / 0.15)` }}
                  >
                    <Info className="h-3 w-3" style={{ color: `hsl(${fmt.color})` }} />
                  </div>
                  <span className="text-sm text-foreground">{pro}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
