import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem("cookie_consent", "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem("cookie_consent", "declined");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-xl"
        >
          <div className="rounded-xl bg-card border border-border shadow-elevated p-5 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-9 h-9 rounded-lg bg-gradient-brand flex items-center justify-center shrink-0">
              <Cookie size={16} className="text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13.5px] font-medium text-foreground tracking-[-0.01em]">We use cookies</p>
              <p className="text-[12.5px] text-muted-foreground mt-0.5 leading-[1.6]">
                We use cookies to improve your experience. See our{" "}
                <Link to="/privacy" className="text-primary hover:underline" onClick={decline}>
                  Privacy Policy
                </Link>.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <Button
                onClick={decline}
                variant="outline"
                className="flex-1 sm:flex-none h-9 text-[13px] font-medium tracking-wide rounded-lg px-4"
              >
                Decline
              </Button>
              <Button
                onClick={accept}
                className="flex-1 sm:flex-none h-9 text-[13px] font-medium tracking-wide bg-gradient-brand text-primary-foreground hover:opacity-90 transition-opacity rounded-lg px-5"
              >
                Accept
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
