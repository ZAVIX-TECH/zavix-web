import PageTransition from "@/components/PageTransition";

const Terms = () => {
  return (
    <PageTransition>
      <div className="pt-[72px]">
        <section className="py-20 lg:py-24 bg-gradient-hero">
          <div className="container">
            <h1 className="text-[2rem] sm:text-[2.75rem] font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.1]">Terms of Service</h1>
            <p className="mt-5 text-primary-foreground/60 text-[15px] max-w-lg leading-[1.75] font-light">Last updated: May 2025</p>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="container max-w-3xl prose prose-sm prose-neutral dark:prose-invert">
            <div className="space-y-10 text-[14.5px] text-muted-foreground leading-[1.85]">

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">1. Acceptance of Terms</h2>
                <p>By engaging Zavix Technologies ("Zavix", "we", "us", or "our") for any services, accessing our website, or entering into a project agreement, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">2. Services</h2>
                <p>Zavix Technologies provides custom software development, mobile application development, SaaS product development, API integrations, and technology consulting services. The specific scope, deliverables, timeline, and pricing for each engagement are defined in a separate Statement of Work (SOW) or project agreement signed by both parties.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">3. Payment Terms</h2>
                <p>Payment schedules are outlined in your project agreement. Generally, projects require an upfront deposit before work begins. Invoices are due within 14 days of issuance unless otherwise agreed. Zavix reserves the right to pause or suspend work on overdue accounts. All fees are non-refundable unless explicitly stated in the project agreement.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">4. Intellectual Property</h2>
                <p>Upon receipt of full payment, all custom code and deliverables produced specifically for your project are assigned to you. Zavix retains ownership of any pre-existing tools, frameworks, libraries, or proprietary internal components used during development. We reserve the right to reference your project in our portfolio unless a non-disclosure agreement is in place.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">5. Client Responsibilities</h2>
                <p>You agree to provide timely feedback, necessary access, and content required for project completion. Delays caused by failure to provide required materials may affect timelines and could result in additional charges. You are responsible for ensuring that any content or data you provide does not infringe on third-party rights.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">6. Confidentiality</h2>
                <p>Both parties agree to keep confidential any proprietary information shared during the engagement. This includes but is not limited to business strategies, technical architecture, source code, and pricing. This obligation survives the termination of the project.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">7. Limitation of Liability</h2>
                <p>Zavix Technologies shall not be liable for any indirect, incidental, or consequential damages arising from the use of our deliverables or services. Our total liability in any matter arising from a project shall not exceed the total fees paid by you for that specific project.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">8. Termination</h2>
                <p>Either party may terminate a project engagement with 14 days written notice. Upon termination, you will be invoiced for all work completed up to the termination date. Zavix will deliver all completed work product upon receipt of outstanding payment.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">9. Governing Law</h2>
                <p>These Terms are governed by the laws of Kenya. Any disputes arising from these Terms or a project engagement shall be subject to the exclusive jurisdiction of the courts of Nairobi, Kenya.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">10. Changes to Terms</h2>
                <p>We reserve the right to update these Terms at any time. Changes will be posted on this page with an updated date. Continued use of our services after changes constitutes acceptance of the revised Terms.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">11. Contact</h2>
                <p>For questions about these Terms, contact us at <a href="mailto:hello@zavixtechnologies.com" className="text-primary hover:underline">hello@zavixtechnologies.com</a>.</p>
              </div>

            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default Terms;
