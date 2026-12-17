"use client";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";

// Page transition: on every navigation a red curtain carrying the page name
// sweeps up and off the screen, revealing the new page underneath.
function label(path) {
  if (!path || path === "/") return "Home";
  const last = path.split("/").filter(Boolean).pop() || "";
  return last.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function Template({ children }) {
  const pathname = usePathname();
  return (
    <>
      <motion.div
        className="page-curtain"
        initial={{ y: "0%" }}
        animate={{ y: "-100%", borderBottomLeftRadius: "50% 18%", borderBottomRightRadius: "50% 18%" }}
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
        aria-hidden="true"
      >
        <motion.span initial={{ y: 0, opacity: 1 }} animate={{ y: -40, opacity: 0 }} transition={{ duration: 0.45, delay: 0.05 }}>
          {label(pathname)}
        </motion.span>
      </motion.div>
      <motion.div initial={{ y: 60, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}>
        {children}
      </motion.div>
    </>
  );
}
