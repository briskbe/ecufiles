import { motion } from "framer-motion";

export function Scene2_Experience() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-[#232323] overflow-hidden"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "-100%", opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div
        className="absolute left-0 top-0 bottom-0 w-1/2 bg-[#FFC300] origin-left"
        animate={{ skewX: [0, -2, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-[#232323]" />

      <motion.div
        className="absolute top-[10%] right-[10%] w-[15vw] h-[15vw] rounded-full border border-[#FFC300]/10"
        animate={{ scale: [1, 1.15, 1], rotate: [0, 90, 180] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div className="relative z-10 w-full max-w-[95%] px-[2vw] flex flex-row items-center justify-between">
        <div className="w-1/2 pr-[2vw]">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8, type: "spring" }}
            className="flex flex-col items-center justify-center"
          >
            <motion.h2
              className="text-[8vw] font-display font-bold text-[#232323] leading-none m-0"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              25+
            </motion.h2>
            <p className="text-[2.5vw] font-sans font-bold text-[#232323] uppercase tracking-widest mt-[0.5vw]">Years Experience</p>
          </motion.div>
        </div>
        
        <div className="w-1/2 pl-[2vw] border-l border-white/20">
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
          >
            <motion.h2
              className="text-[6.5vw] font-display font-bold text-white leading-none m-0"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              25,000<span className="text-[#FFC300]">+</span>
            </motion.h2>
            <p className="text-[1.3vw] font-sans text-gray-300 mt-[1vw] leading-relaxed max-w-md">
              Satisfied automotive professionals worldwide trust our files daily.
            </p>
          </motion.div>
        </div>
      </div>
      
      <motion.div 
        className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 text-[30vw] font-display font-black text-black/5 z-0 pointer-events-none"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 1, 0.7], scale: [0.5, 1, 1.1] }}
        transition={{ duration: 3, ease: "easeOut" }}
      >
        25
      </motion.div>
    </motion.div>
  );
}
