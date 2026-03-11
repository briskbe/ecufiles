import { motion, AnimatePresence } from "framer-motion";
import { useVideoPlayer } from "@/lib/video";
import hpLogo from "@assets/Group_16_1765310783985.webp";
import { Scene1_Intro } from "./video_scenes/Scene1_Intro";
import { Scene2_Experience } from "./video_scenes/Scene2_Experience";
import { Scene3_Quality } from "./video_scenes/Scene3_Quality";
import { Scene4_Speed } from "./video_scenes/Scene4_Speed";
import { Scene5_Guarantee } from "./video_scenes/Scene5_Guarantee";
import { Scene6_Offer } from "./video_scenes/Scene6_Offer";
import { Scene7_Outro } from "./video_scenes/Scene7_Outro";

const SCENE_DURATIONS = {
  intro: 5000,
  experience: 4000,
  quality: 5000,
  speed: 4500,
  guarantee: 4000,
  offer: 5000,
  outro: 4000,
};

export function VideoTemplate() {
  const { currentScene } = useVideoPlayer({
    durations: SCENE_DURATIONS,
  });

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#232323] text-white font-sans selection:bg-[#FFC300] selection:text-black">
      
      {/* Persistent Background Layer */}
      <motion.div 
        className="absolute inset-0 z-0 opacity-20"
        animate={{
          background: currentScene % 2 === 0 
            ? "radial-gradient(circle at 30% 30%, rgba(255, 195, 0, 0.15) 0%, rgba(35, 35, 35, 0) 60%)"
            : "radial-gradient(circle at 70% 70%, rgba(255, 195, 0, 0.1) 0%, rgba(35, 35, 35, 0) 60%)"
        }}
        transition={{ duration: 2, ease: "easeInOut" }}
      />
      
      {/* Persistent grid texture */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: "linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }}
      />

      {/* Persistent Brand Logo - Top Left */}
      <motion.div 
        className="absolute top-[2vh] left-[2vw] z-50 flex items-center gap-[0.8vw]"
        animate={{ 
          opacity: currentScene === 6 ? 0 : 1,
          y: currentScene === 6 ? -20 : 0
        }}
        transition={{ duration: 0.8 }}
      >
        <img src={hpLogo} alt="HP Chiptuningfiles" className="h-[2.5vw] object-contain" />
      </motion.div>

      {/* Cross-scene Accent Lines */}
      <motion.div 
        className="absolute bottom-0 left-0 h-[0.3vh] bg-[#FFC300] z-40"
        animate={{
          width: `${((currentScene + 1) / 7) * 100}%`
        }}
        transition={{ duration: 1.5, ease: "circOut" }}
      />

      {/* Scene Content Container */}
      <div className="relative w-full h-full z-10">
        <AnimatePresence mode="popLayout">
          {currentScene === 0 && <Scene1_Intro key="scene-1" />}
          {currentScene === 1 && <Scene2_Experience key="scene-2" />}
          {currentScene === 2 && <Scene3_Quality key="scene-3" />}
          {currentScene === 3 && <Scene4_Speed key="scene-4" />}
          {currentScene === 4 && <Scene5_Guarantee key="scene-5" />}
          {currentScene === 5 && <Scene6_Offer key="scene-6" />}
          {currentScene === 6 && <Scene7_Outro key="scene-7" />}
        </AnimatePresence>
      </div>
    </div>
  );
}
