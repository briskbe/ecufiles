import { motion } from "framer-motion";
import mercedesImg from "@assets/Mercedes_C63_1766180053030.webp";

export function Scene6_Offer() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-[#232323] overflow-hidden"
      initial={{ clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)" }}
      animate={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
      exit={{ y: "-100%", opacity: 0 }}
      transition={{ duration: 1.0, ease: [0.76, 0, 0.24, 1] }}
    >
      {/* Background effects */}
      <motion.div 
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle at 50% 50%, rgba(255, 195, 0, 0.4) 0%, transparent 70%)"
        }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div className="absolute top-0 right-0 w-1/3 h-full z-0">
        <motion.img 
          src={mercedesImg} 
          alt="Mercedes" 
          className="w-full h-full object-cover opacity-30 mix-blend-screen"
          initial={{ x: 50, scale: 1.2 }}
          animate={{ x: 0, scale: 1 }}
          transition={{ duration: 5 }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#232323] to-transparent" />
      </div>

      <div className="relative z-10 w-full max-w-[95%] px-[3vw] text-center">
        <motion.div
          className="inline-block mb-[1.5vw] px-[1.5vw] py-[0.5vw] bg-[#FFC300] text-[#232323] font-display font-bold text-[1.2vw] uppercase tracking-widest rounded-sm shadow-[0_0_30px_rgba(255,195,0,0.5)]"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6, type: "spring" }}
        >
          Introductory Offer
        </motion.div>

        <motion.div
          className="relative inline-block"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8, type: "spring" }}
        >
          <h2 className="text-[8vw] font-display font-black text-white leading-none tracking-tighter drop-shadow-2xl">
            5 <span className="text-[#FFC300]">FILES</span>
          </h2>
          <motion.div 
            className="absolute -right-[2vw] -top-[2vw] bg-red-600 text-white font-bold font-sans text-[1.5vw] py-[1vw] px-[1.5vw] rounded-full rotate-12 shadow-xl border-[0.3vw] border-[#232323]"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 2.0, duration: 0.5, type: "spring", bounce: 0.6 }}
          >
            FOR €50
          </motion.div>
        </motion.div>

        <motion.p
          className="text-[2.5vw] font-sans text-gray-300 mt-[2vw]"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 2.5, duration: 0.6 }}
        >
          Experience the quality risk-free.
        </motion.p>
      </div>
    </motion.div>
  );
}
