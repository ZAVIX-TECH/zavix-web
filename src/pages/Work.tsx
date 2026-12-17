import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Check } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { portfolioProjects } from "@/data/projects";

const Work = () => {
  return (
    <PageTransition>
      <div className="pt-[72px]">
        <section className="py-20 lg:py-24 bg-gradient-hero">
          <div className="container">
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary-foreground/60">
              Portfolio
            </span>
            <h1 className="mt-3 text-[2rem] sm:text-[2.75rem] font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.1]">
              Our Work
            </h1>
            <p className="mt-5 text-primary-foreground/70 text-[15px] max-w-lg leading-[1.75] font-light">
              Real products shipped to production. Here is what we have engineered for startups, educators, and growing enterprises.
            </p>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="container space-y-10">
            {portfolioProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group grid lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-8 lg:p-10 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-300"
              >
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg:col-span-6 block overflow-hidden rounded-xl border border-border bg-white aspect-[16/10]"
                >
                  <img
                    src={project.image}
                    alt={`${project.name} — ${project.tagline}`}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </a>

                <div className="lg:col-span-6 space-y-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-muted-foreground">
                      {project.category}
                    </span>
                    <span className="text-muted-foreground/40">•</span>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                    >
                      {project.displayUrl} <ExternalLink size={12} />
                    </a>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-[1.75rem] font-display font-bold text-foreground tracking-[-0.02em]">
                      {project.name}
                    </h2>
                    <p className="text-[14px] font-medium text-muted-foreground mt-1">
                      {project.tagline}
                    </p>
                  </div>

                  <p className="text-[14px] text-muted-foreground leading-[1.75]">
                    {project.summary}
                  </p>

                  <div className="pt-1">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-foreground/80 mb-3">
                      Key Deliverables
                    </h3>
                    <ul className="space-y-2.5">
                      {project.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[13.5px] text-foreground/90">
                          <span className="mt-0.5 w-4 h-4 rounded-full border border-border flex items-center justify-center shrink-0 text-foreground/80">
                            <Check size={10} strokeWidth={2.25} />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-secondary/70 text-foreground/80 border border-border/60"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      <Button className="bg-gradient-accent text-accent-foreground font-medium text-[13.5px] tracking-wide px-6 h-10 hover:opacity-90 transition-opacity rounded-lg gap-2">
                        Visit {project.displayUrl} <ExternalLink size={14} />
                      </Button>
                    </a>
                    <Link to="/contact">
                      <Button variant="outline" className="text-[13.5px] h-10 rounded-lg gap-1.5">
                        Build Something Similar <ArrowRight size={14} />
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}

            {/* CTA Banner */}
            <div className="mt-16 p-8 sm:p-10 rounded-2xl bg-secondary/40 border border-border text-center">
              <h2 className="text-lg sm:text-xl font-display font-bold text-foreground tracking-[-0.015em] mb-2">
                Have a product you want us to build?
              </h2>
              <p className="text-[13.5px] text-muted-foreground max-w-md mx-auto mb-6 leading-[1.7]">
                From AI-powered SaaS platforms to enterprise web and mobile systems, we partner with teams to ship software that scales.
              </p>
              <Link to="/contact">
                <Button className="bg-gradient-accent text-accent-foreground font-medium text-[13.5px] tracking-wide px-7 h-11 hover:opacity-90 transition-opacity rounded-lg gap-2">
                  Start a Project <ArrowRight size={15} />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default Work;
