import LandingLayout from "@/components/layout/LandingLayout";
import { EVTuningResults } from "@/components/EVTuningResults";

export default function DemoEVTuning() {
  return (
    <LandingLayout>
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 py-20">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-4 text-center">
            EV Tuning Results Component Demo
          </h1>
          <p className="text-gray-400 text-center mb-8">
            This is how the component will appear in your news articles
          </p>
          <EVTuningResults />
        </div>
      </div>
    </LandingLayout>
  );
}
