import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

const LOGO_SIZE = 120;
const EASE = [0.65, 0, 0.35, 1];

const Preloader = ({ onComplete }) => {
  const logoControls = useAnimationControls();
  const riseControls = useAnimationControls();
  const onCompleteRef = useRef(onComplete);
  const [done, setDone] = useState(false);
  const [showBackdrop, setShowBackdrop] = useState(true);

  onCompleteRef.current = onComplete;

  // Lock scroll while the preloader is visible
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      // 1. Logo fades in
      await logoControls.start({
        opacity: 1,
        scale: 1,
        transition: { duration: 0.8, ease: EASE },
      });
      if (cancelled) return;

      await new Promise((r) => setTimeout(r, 400));
      if (cancelled) return;

      // 2. Gradient rises from bottom to top
      await riseControls.start({
        y: "-200vh",
        transition: { duration: 1.8, ease: EASE },
      });
      if (cancelled) return;

      // The gradient now covers the screen. Remove the static backdrop before
      // it moves away so the landing page is revealed without a white flash.
      setShowBackdrop(false);

      await new Promise((r) => setTimeout(r, 250));
      if (cancelled) return;

      // 3. Gradient and logo go back down together, revealing the landing page.
      //    (same "vh" unit as the rise, so no snapping)
      await Promise.all([
        riseControls.start({
          y: "0vh",
          transition: { duration: 1.6, ease: EASE },
        }),
        logoControls.start({
          y: "75vh",
          transition: { duration: 1.6, ease: EASE },
        }),
      ]);
      if (cancelled) return;

      setDone(true);
      onCompleteRef.current?.();
    };

    run();

    return () => {
      cancelled = true;
      logoControls.stop();
      riseControls.stop();
    };
  }, [logoControls, riseControls]);

  if (done) return null;

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[10000] overflow-hidden"
      style={{ backgroundColor: showBackdrop ? "#FAFAF9" : "transparent" }}
    >
      {/* Moving gradient layer */}
      <motion.div
        className="pointer-events-none absolute left-0 w-full"
        initial={{ y: "0vh" }}
        animate={riseControls}
        style={{
          top: "100vh",
          height: "200vh",
          willChange: "transform",
        }}
      >
        {/* Gradient, main color #014480 */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='table' tableValues='0 .16'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E\"), linear-gradient(to bottom, #012a52 0%, #012a52 20%, #014480 40%, #014480 68%, #0a6bc2 88%, #3d9fe8 100%)",
            backgroundSize: "180px 180px, 100% 100%",
            backgroundBlendMode: "soft-light, normal",
          }}
        />
      </motion.div>

      {/* Logo */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.img
          src="/favicon.svg"
          alt="LinksHub"
          draggable={false}
          initial={{ opacity: 0, scale: 0.85, y: "0vh" }}
          animate={logoControls}
          className="select-none object-contain"
          style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
        />
      </div>
    </motion.div>
  );
};

export default Preloader;
