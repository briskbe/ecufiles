import { motion } from "framer-motion";

export function Scene5_Guarantee() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-[#232323]"
      initial={{ opacity: 0, scale: 1.2 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ filter: "blur(20px)", opacity: 0 }}
      transition={{ duration: 1.0, ease: "easeOut" }}
    >
      <div className="absolute inset-0 flex items-center justify-center opacity-5">
        <motion.div 
          className="w-[80vw] h-[80vw] border-[10vw] border-[#FFC300] rounded-full"
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: 2, rotate: 180 }}
          transition={{ duration: 4, ease: "linear" }}
        />
      </div>

      <div className="relative z-10 max-w-[90%] text-center px-[2vw]">
        <motion.div
          className="mx-auto w-[8vw] h-[8vw] rounded-full border-[0.3vw] border-[#FFC300] flex items-center justify-center mb-[1.5vw] bg-[#232323]"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, duration: 0.8, type: "spring", stiffness: 200 }}
        >
          <svg className="w-[4vw] h-[4vw] text-[#FFC300]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>

        <motion.h2
          className="text-[6vw] font-display font-bold text-white uppercase tracking-tight mb-[1.5vw]"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          100% Satisfaction
        </motion.h2>
        
        <motion.p
          className="text-[2vw] font-display font-semibold text-[#FFC300] uppercase tracking-widest"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.6 }}
        >
          Guarantee
        </motion.p>
        
        <motion.div
          className="mt-[2vw] pt-[2vw] border-t border-white/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
        >
          <p className="text-[1.2vw] text-gray-400 font-sans max-w-[90%] mx-auto leading-relaxed">
            We stand behind every file we write. If you're not completely satisfied with the result, we'll revise it until it's perfect—or your money back.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
