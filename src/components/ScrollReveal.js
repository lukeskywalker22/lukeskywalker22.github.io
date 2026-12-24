import PropTypes from "prop-types";
import { motion, useAnimationControls, useInView } from "motion/react";
import { useEffect, useRef } from "react";

const hiddenState = { opacity: 0, y: 24, scale: 0.96 };
const revealDuration = 0.35;
const staggerDelay = 0.08;

let pendingReveals = [];
let revealFrame = null;

const cancelPendingReveal = (controls) => {
  pendingReveals = pendingReveals.filter(
    (reveal) => reveal.controls !== controls,
  );

  if (pendingReveals.length === 0 && revealFrame !== null) {
    cancelAnimationFrame(revealFrame);
    revealFrame = null;
  }
};

const queueReveal = (controls, element) => {
  cancelPendingReveal(controls);
  pendingReveals.push({ controls, element });

  if (revealFrame !== null) {
    return;
  }

  revealFrame = requestAnimationFrame(() => {
    revealFrame = null;
    const reveals = pendingReveals.sort(
      (first, second) =>
        first.element.getBoundingClientRect().top -
        second.element.getBoundingClientRect().top,
    );
    pendingReveals = [];

    reveals.forEach(({ controls: animationControls }, index) => {
      animationControls.start({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: revealDuration,
          ease: "easeOut",
          delay: index * staggerDelay,
        },
      });
    });
  });
};

const ScrollReveal = ({ children, once = false }) => {
  const elementRef = useRef(null);
  const controls = useAnimationControls();
  const isInView = useInView(elementRef, { amount: 0.15, once });

  useEffect(() => {
    if (isInView && elementRef.current) {
      queueReveal(controls, elementRef.current);
    } else if (!once) {
      cancelPendingReveal(controls);
      controls.start({
        ...hiddenState,
        transition: { duration: revealDuration, ease: "easeOut" },
      });
    }

    return () => cancelPendingReveal(controls);
  }, [controls, isInView, once]);

  return (
    <motion.div ref={elementRef} initial={hiddenState} animate={controls}>
      {children}
    </motion.div>
  );
};

ScrollReveal.propTypes = {
  children: PropTypes.node.isRequired,
  once: PropTypes.bool,
};

export default ScrollReveal;
