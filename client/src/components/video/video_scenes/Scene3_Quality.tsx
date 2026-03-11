import { motion } from "framer-motion";
import dynoImg from "@assets/generated_images/generated_image_1.png";
import ecuImg from "@assets/generated_images/generated_image_0.png";

export function Scene3_Quality() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-start overflow-hidden bg-[#232323]"
      initial={{ clipPath: "circle(0% at 50% 50%)" }}
      animate={{ clipPath: "circle(150% at 50% 50%)" }}
      exit={{ opacity: 0, filter: "blur(20px)" }}
      transition={{ duration: 1.2, ease: [0.6, 0.05, 0.01, 0.99] }}
    >
      <div className="absolute right-0 top-0 bottom-0 w-2/3 h-full z-0">
        <motion.img 
          src={dynoImg} 
          alt="Dyno Testing" 
          className="w-full h-full object-cover opacity-60"
          initial={{ x: 100, scale: 1.1 }}
          animate={{ x: 0, scale: [1.1, 1, 1.03] }}
          transition={{ duration: 5, ease: "easeOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#232323] via-[#232323]/80 to-transparent" />
      </div>

      <motion.div
        className="absolute bottom-[8%] right-[5%] w-[18vw] h-[12vw] rounded-lg overflow-hidden z-5 shadow-2xl border border-[#FFC300]/30"
        initial={{ y: 80, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ delay: 2, duration: 0.8, type: "spring" }}
      >
        <motion.img
          src={ecuImg}
          alt="ECU Hardware"
          className="w-full h-full object-cover"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#232323]/60 to-transparent" />
      </motion.div>

      <div className="relative z-10 max-w-[50%] pl-[4vw] pt-[4vw]">
        <motion.div
          className="w-[4vw] h-[0.3vh] bg-[#FFC300] mb-[2vw]"
          initial={{ width: 0 }}
          animate={{ width: "4vw" }}
          transition={{ delay: 0.8, duration: 0.5 }}
        />
        
        <motion.h2
          className="text-[5vw] font-display font-bold text-white uppercase leading-[1.1] mb-[1.5vw]"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1, duration: 0.8, ease: "easeOut" }}
        >
          Dyno-Tested <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFC300] to-yellow-200">Perfection</span>
        </motion.h2>

        <motion.ul className="space-y-[1.2vw] mt-[2.5vw] font-sans text-[1.1vw] text-gray-200">
          {[
            "Developed by in-house engineers",
            "Thoroughly tested on 4WD Dyno",
            "Optimal performance & safety",
            "Custom tailored to your vehicle"
          ].map((item, index) => (
            <motion.li 
              key={index}
              className="flex items-center gap-[0.8vw]"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1.5 + (index * 0.2), duration: 0.5 }}
            >
              <motion.div
                className="w-[0.6vw] h-[0.6vw] rounded-full bg-[#FFC300]"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 2 + index * 0.3 }}
              />
              {item}
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </motion.div>
  );
}
