import { motion } from "framer-motion";

const Testimonials = () => {
  return (
    <section className="py-28 lg:py-32">
      <div className="container">
        <div className="text-center max-w-xl mx-auto mb-20">
          <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-accent">Testimonials</span>
          <h2 className="mt-4 text-[1.75rem] sm:text-[2.15rem] font-display font-bold text-foreground tracking-[-0.02em] leading-[1.15]">
            Trusted by Teams That Ship
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
          className="py-16 px-8 rounded-xl bg-card border border-border shadow-card text-center max-w-3xl mx-auto"
        >
          <p className="font-display font-semibold text-[15px] text-foreground mb-2 tracking-[-0.01em]">Testimonials coming soon</p>
          <p className="text-[13px] text-muted-foreground leading-[1.7]">We're just getting started. Client feedback will appear here as we grow.</p>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
