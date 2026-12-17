import PageTransition from "@/components/PageTransition";

const Privacy = () => {
  return (
    <PageTransition>
      <div className="pt-[72px]">
        <section className="py-20 lg:py-24 bg-gradient-hero">
          <div className="container">
            <h1 className="text-[2rem] sm:text-[2.75rem] font-display font-bold text-primary-foreground tracking-[-0.025em] leading-[1.1]">Privacy Policy</h1>
            <p className="mt-5 text-primary-foreground/60 text-[15px] max-w-lg leading-[1.75] font-light">Last updated: May 2025</p>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="container max-w-3xl">
            <div className="space-y-10 text-[14.5px] text-muted-foreground leading-[1.85]">

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">1. Overview</h2>
                <p>Zavix Technologies ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard information when you visit our website or engage our services. By using our website or services, you consent to the practices described here.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">2. Information We Collect</h2>
                <p>We may collect the following types of information:</p>
                <ul className="mt-3 space-y-2 list-disc list-inside">
                  <li><span className="font-medium text-foreground">Contact information</span> — name, email address, company name, and phone number submitted via our contact form.</li>
                  <li><span className="font-medium text-foreground">Project information</span> — details about your project, budget, and requirements that you voluntarily provide.</li>
                  <li><span className="font-medium text-foreground">Usage data</span> — pages visited, time spent, browser type, and referring URLs collected via analytics tools.</li>
                  <li><span className="font-medium text-foreground">Communications</span> — emails and messages exchanged during a project engagement.</li>
                </ul>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">3. How We Use Your Information</h2>
                <p>We use the information we collect to:</p>
                <ul className="mt-3 space-y-2 list-disc list-inside">
                  <li>Respond to enquiries and deliver project services</li>
                  <li>Send project updates, invoices, and relevant communications</li>
                  <li>Improve our website and understand how visitors use it</li>
                  <li>Comply with legal obligations</li>
                </ul>
                <p className="mt-3">We do not sell, rent, or trade your personal information to third parties.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">4. Data Storage & Security</h2>
                <p>Your data is stored securely and access is limited to team members who need it to deliver services. We use industry-standard measures to protect against unauthorised access, alteration, or disclosure. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">5. Cookies</h2>
                <p>Our website may use cookies and similar tracking technologies to improve your browsing experience and gather usage analytics. You can control cookie settings through your browser. Disabling cookies may affect certain functionality of the site.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">6. Third-Party Services</h2>
                <p>We may use third-party tools such as analytics providers and form submission services. These services have their own privacy policies and may collect data in accordance with those policies. We are not responsible for their practices.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">7. Your Rights</h2>
                <p>You have the right to request access to, correction of, or deletion of your personal data that we hold. To exercise these rights, contact us at <a href="mailto:hello@zavixtechnologies.com" className="text-primary hover:underline">hello@zavixtechnologies.com</a>. We will respond within a reasonable timeframe.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">8. Data Retention</h2>
                <p>We retain personal data for as long as necessary to fulfil the purposes outlined in this policy, or as required by law. Project-related communications and records may be retained for up to 5 years for legal and accounting purposes.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">9. Children's Privacy</h2>
                <p>Our services are not directed at individuals under the age of 18. We do not knowingly collect personal information from minors. If you believe we have inadvertently collected such information, please contact us and we will promptly delete it.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">10. Changes to This Policy</h2>
                <p>We may update this Privacy Policy from time to time. Changes will be reflected on this page with a revised date. We encourage you to review this page periodically.</p>
              </div>

              <div>
                <h2 className="text-[1.1rem] font-display font-bold text-foreground tracking-[-0.01em] mb-3">11. Contact</h2>
                <p>If you have any questions about this Privacy Policy, please reach out at <a href="mailto:hello@zavixtechnologies.com" className="text-primary hover:underline">hello@zavixtechnologies.com</a>.</p>
              </div>

            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
};

export default Privacy;
