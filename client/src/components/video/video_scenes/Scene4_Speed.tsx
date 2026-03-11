import { motion } from "framer-motion";

export function Scene4_Speed() {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFC300]"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div 
        className="absolute inset-0 border-[20px] border-[#232323] m-8 z-0 pointer-events-none"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: [0, 1, 0.8], scale: [0.9, 1, 1.02] }}
        transition={{ duration: 4, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute top-[15%] left-[15%] w-[6vw] h-[6vw] rounded-full bg-[#232323]/10"
        animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[20%] right-[20%] w-[4vw] h-[4vw] rounded-full bg-[#232323]/8"
        animate={{ y: [0, 10, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div className="relative z-10 text-center max-w-[90%] px-[2vw]">
        <div className="flex justify-center gap-[2.5vw] mb-[2.5vw]">
          <motion.div
            className="flex flex-col items-center"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6, type: "spring" }}
          >
            <motion.div
              className="text-[#232323] font-display font-black text-[7vw] leading-none"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
            >
              30<span className="text-[4vw]">m</span>
            </motion.div>
            <div className="text-[#232323] font-sans font-bold uppercase tracking-widest text-[1.2vw] mt-[1vw]">File Delivery</div>
          </motion.div>

          <motion.div
            className="w-[0.1vw] h-[8vw] bg-[#232323]/20 self-center"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.8, duration: 0.4 }}
          />

          <motion.div
            className="flex flex-col items-center"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6, type: "spring" }}
          >
            <motion.div
              className="text-[#232323] font-display font-black text-[7vw] leading-none"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            >
              24<span className="text-[4vw]">/7</span>
            </motion.div>
            <div className="text-[#232323] font-sans font-bold uppercase tracking-widest text-[1.2vw] mt-[1vw]">WhatsApp Support</div>
          </motion.div>
        </div>

        <motion.div
          className="inline-flex items-center gap-[1vw] bg-[#232323] text-white px-[2vw] py-[1vw] rounded-full"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [0.8, 1, 1.02, 1], opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.5, type: "spring", stiffness: 200 }}
        >
          <motion.svg
            viewBox="0 0 24 24"
            className="w-[1.5vw] h-[1.5vw] fill-current text-[#4CAF50]"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </motion.svg>
          <span className="font-sans font-semibold text-[1.1vw] tracking-wide">Expert assistance when you need it</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
