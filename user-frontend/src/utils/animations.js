// ============================================
// Universal Framer Motion Animation Presets
// Maps all variant keys (hidden/visible, initial/animate, hover/tap)
// ============================================

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

export const staggerContainerSlow = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

export const fadeInUp = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
  initial: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
};

export const fadeIn = {
  hidden: { opacity: 1 },
  visible: { opacity: 1 },
  initial: { opacity: 1 },
  animate: { opacity: 1 },
};

export const scaleIn = {
  hidden: { opacity: 1, scale: 1 },
  visible: { opacity: 1, scale: 1 },
  initial: { opacity: 1, scale: 1 },
  animate: { opacity: 1, scale: 1 },
};

export const slideInLeft = {
  hidden: { opacity: 1, x: 0 },
  visible: { opacity: 1, x: 0 },
  initial: { opacity: 1, x: 0 },
  animate: { opacity: 1, x: 0 },
};

export const slideInRight = {
  hidden: { opacity: 1, x: 0 },
  visible: { opacity: 1, x: 0 },
  initial: { opacity: 1, x: 0 },
  animate: { opacity: 1, x: 0 },
};

export const hoverLift = {
  hover: {
    y: -4,
    boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.1)',
    transition: { duration: 0.3 },
  },
  y: -4,
  boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.1)',
  transition: { duration: 0.3 },
};

export const hoverScale = {
  hover: { scale: 1.03, transition: { duration: 0.3 } },
  scale: 1.03,
  transition: { duration: 0.3 },
};

export const hoverGlow = {
  hover: {
    boxShadow: '0 0 24px rgba(37, 99, 235, 0.15)',
    borderColor: 'rgba(37, 99, 235, 0.3)',
    transition: { duration: 0.3 },
  },
  boxShadow: '0 0 24px rgba(37, 99, 235, 0.15)',
  borderColor: 'rgba(37, 99, 235, 0.3)',
  transition: { duration: 0.3 },
};

export const tapShrink = {
  tap: { scale: 0.97, transition: { duration: 0.1 } },
  scale: 0.97,
  transition: { duration: 0.1 },
};

export const pageTransition = {
  initial: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 1, y: 0 },
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0 },
};

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const modalContent = {
  initial: { opacity: 1, scale: 1, y: 0 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 1, scale: 1, y: 0 },
  hidden: { opacity: 1, scale: 1, y: 0 },
  visible: { opacity: 1, scale: 1, y: 0 },
};

export const scrollViewport = { once: true, margin: '-80px' };
