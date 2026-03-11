import { motion } from "framer-motion";
import hpLogo from "@assets/Group_16_1765310783985.webp";

export function Scene7_Outro() {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFC300]"
      initial={{ clipPath: "circle(0% at 50% 50%)" }}
      animate={{ clipPath: "circle(150% at 50% 50%)" }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.15) 0%, transparent 60%)" }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute top-[10%] left-[10%] w-[8vw] h-[8vw] rounded-full border border-[#232323]/10"
        animate={{ y: [0, -20, 0], rotate: [0, 180, 360] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[15%] right-[15%] w-[5vw] h-[5vw] rounded-full bg-[#232323]/5"
        animate={{ x: [0, 15, 0], y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1, 1], opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8, type: "spring", stiffness: 200 }}
          className="mb-[3vw]"
        >
          <motion.img
            src={hpLogo}
            alt="HP Chiptuningfiles"
            className="h-[8vw] object-contain"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          />
        </motion.div>
        
        <motion.p
          className="text-[1.8vw] font-display font-semibold text-[#232323]/90 uppercase tracking-[0.3em]"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          The Nr1 Chiptuning File Service from Europe
        </motion.p>
        
        <motion.p
          className="mt-[1.5vw] text-[1.3vw] font-sans font-bold text-[#232323]/60 uppercase tracking-widest"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
        >
          hpchiptuningfiles.com
        </motion.p>
        
        <motion.div
          className="mt-[2.5vw] flex gap-[1vw]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-[0.5vw] h-[0.5vw] rounded-full bg-[#232323]"
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 2.5 + i * 0.2 }}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
