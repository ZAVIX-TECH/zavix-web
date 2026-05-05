import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";

const Blog = () => {
  return (
    <PageTransition>
      <div className="pt-[72px]">
        <section className="py-20 lg:py-24 bg-gradient-hero">
          <div className="container">
            <h1 className="text-[2rem] sm:text-[2.75rem] font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.1]">Blog & Insights</h1>
            <p className="mt-5 text-primary-foreground/60 text-[15px] max-w-lg leading-[1.75] font-light">Technical deep dives, industry perspectives, and lessons learned from building software.</p>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="container max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="py-16 px-8 rounded-xl bg-card border border-border shadow-card text-center"
            >
              <p className="font-display font-semibold text-[15px] text-foreground mb-2 tracking-[-0.01em]">No posts yet</p>
              <p className="text-[13px] text-muted-foreground leading-[1.7]">We're working on some great content. Check back soon.</p>
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default Blog;
