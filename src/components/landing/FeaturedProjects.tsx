import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { portfolioProjects } from "@/data/projects";

const FeaturedProjects = () => {
  const featured = portfolioProjects.filter((p) => p.featured);

  return (
    <section className="py-28 lg:py-32 bg-gradient-surface">
      <div className="container">
        <div className="flex items-end justify-between mb-16">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-accent">Our Work</span>
            <h2 className="mt-4 text-[1.75rem] sm:text-[2.15rem] font-display font-bold text-foreground tracking-[-0.02em] leading-[1.15]">
              Featured Projects
            </h2>
          </div>
          <Link to="/work" className="hidden sm:block">
            <Button variant="ghost" className="text-primary font-medium text-[13px] tracking-wide">
              View All <ArrowRight className="ml-1.5" size={15} />
            </Button>
          </Link>
        </div>

        <div className="space-y-8">
          {featured.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group grid lg:grid-cols-12 gap-8 lg:gap-10 items-center p-6 sm:p-8 lg:p-10 rounded-2xl bg-card border border-border shadow-card hover:shadow-elevated transition-all duration-300"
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
                  loading="lazy"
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
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-foreground tracking-[-0.02em]">
                    {project.name}
                  </h3>
                  <p className="text-[13.5px] font-medium text-muted-foreground mt-1">
                    {project.tagline}
                  </p>
                </div>

                <p className="text-[14px] text-muted-foreground leading-[1.75]">
                  {project.summary}
                </p>

                <ul className="space-y-2.5 pt-1">
                  {project.highlights.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13px] text-foreground/90">
                      <span className="mt-0.5 w-4 h-4 rounded-full border border-border flex items-center justify-center shrink-0 text-foreground/80">
                        <Check size={10} strokeWidth={2.25} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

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
                    <Button className="bg-gradient-accent text-accent-foreground font-medium text-[13px] tracking-wide px-5 h-10 hover:opacity-90 transition-opacity rounded-lg gap-2">
                      Visit {project.displayUrl} <ExternalLink size={14} />
                    </Button>
                  </a>
                  <Link to="/work">
                    <Button variant="outline" className="text-[13px] h-10 rounded-lg gap-1.5">
                      Case Details <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 text-center sm:hidden">
          <Link to="/work">
            <Button variant="ghost" className="text-primary font-medium text-[13px] tracking-wide">
              View All Projects <ArrowRight className="ml-1.5" size={15} />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjects;
