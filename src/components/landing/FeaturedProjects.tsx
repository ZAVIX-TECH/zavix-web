import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const FeaturedProjects = () => {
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

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
          className="py-16 px-8 rounded-xl bg-card border border-border shadow-card text-center"
        >
          <p className="font-display font-semibold text-[15px] text-foreground mb-2 tracking-[-0.01em]">Projects coming soon</p>
          <p className="text-[13px] text-muted-foreground leading-[1.7]">We're currently heads-down on some exciting work. Check back soon to see what we've been building.</p>
        </motion.div>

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
