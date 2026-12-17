import { Code2, Smartphone, Layers, Workflow, Compass } from "lucide-react";
import { motion } from "framer-motion";

const services = [
  { icon: Code2, title: "Web Development", desc: "High-performance web applications built with modern frameworks and best practices." },
  { icon: Smartphone, title: "Mobile Apps", desc: "Native and cross-platform mobile experiences that users love." },
  { icon: Layers, title: "SaaS Development", desc: "Scalable SaaS products from architecture to launch and beyond." },
  { icon: Workflow, title: "API & Integrations", desc: "Robust APIs and third-party integrations that connect your systems." },
  { icon: Compass, title: "Consulting", desc: "Strategic technical guidance to align technology with business goals." },
];

const ServicesOverview = () => {
  return (
    <section className="py-28 lg:py-32 bg-gradient-surface">
      <div className="container">
        <div className="text-center max-w-xl mx-auto mb-20">
          <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-accent">What We Do</span>
          <h2 className="mt-4 text-[1.75rem] sm:text-[2.15rem] font-display font-bold text-foreground tracking-[-0.02em] leading-[1.15]">
            End-to-End Engineering Services
          </h2>
          <p className="mt-5 text-[15px] text-muted-foreground leading-[1.75]">
            We partner with ambitious companies to design, build, and scale software that moves the needle.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group p-8 lg:p-9 rounded-2xl bg-card shadow-card border border-border hover:shadow-elevated hover:-translate-y-1 transition-all duration-300"
            >
              <div className="mb-6 text-foreground group-hover:scale-105 transition-transform duration-300 w-fit">
                <service.icon size={26} strokeWidth={1.65} />
              </div>
              <h3 className="font-display font-semibold text-[17px] text-foreground mb-3 tracking-[-0.01em]">{service.title}</h3>
              <p className="text-[14px] text-muted-foreground leading-[1.7]">{service.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesOverview;
