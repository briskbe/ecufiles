import { motion } from "framer-motion";
import m4CslImg from "@assets/M4_CSL_1766180053030.webp";

export function Scene1_Intro() {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#232323]"
      initial={{ clipPath: "polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)" }}
      animate={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
      exit={{ scale: 1.1, opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="absolute inset-0 z-0">
        <motion.img 
          src={m4CslImg} 
          alt="BMW M4 CSL" 
          className="w-full h-full object-cover opacity-40 mix-blend-luminosity"
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 5, ease: "linear" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#232323] via-transparent to-[#232323]" />
      </div>

      <div className="relative z-10 text-center max-w-[90%] px-[2vw]">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
          className="mb-[1vw] inline-block px-[1vw] py-[0.3vw] border border-[#FFC300] text-[#FFC300] font-sans text-[0.9vw] tracking-widest uppercase rounded-full"
        >
          Premium File Provider
        </motion.div>
        
        <motion.h1
          className="text-[6vw] font-display font-bold leading-none text-white uppercase tracking-tight"
          initial={{ y: 40, opacity: 0, rotateX: 20 }}
          animate={{ y: 0, opacity: 1, rotateX: 0 }}
          transition={{ delay: 1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          The <span className="text-[#FFC300]">Nr1</span> Chiptuning
          <br />
          File Service
        </motion.h1>
        
        <motion.p
          className="mt-[4vh] text-[2.5vw] text-gray-300 font-sans max-w-[80%] mx-auto font-light"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8, ease: "easeOut" }}
        >
          From Europe. To the World.
        </motion.p>
      </div>
    </motion.div>
  );
}
