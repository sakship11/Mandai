import { useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFolderOpen,
  faWrench,
  faScissors,
  faRobot,
  faChartBar
} from '@fortawesome/free-solid-svg-icons';

import Upload from "./components/Upload";
import Preprocessing from "./components/Preprocessing";
import Split from "./components/Split";
import ModelPicker from "./components/ModelPicker";
import Results from "./components/Results";

export default function App() {
  const [step, setStep] = useState(1);
  const [accuracy, setAccuracy] = useState(null);

  const pipeline = [
    { name: "Upload", icon: faFolderOpen },
    { name: "Preprocess", icon: faWrench },
    { name: "Split", icon: faScissors },
    { name: "Model", icon: faRobot },
    { name: "Results", icon: faChartBar }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 p-6 md:p-10 animate-fade-in">

      {/* HEADER */}
      <div className="text-center mb-12 animate-slide-up">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent mb-2">
          🚀 ML Pipeline Builder
        </h1>
        <p className="text-gray-600 text-lg font-medium">
          No-code machine learning. Drag, drop, and train.
        </p>
      </div>

      {/* STEP INDICATOR */}
      <div className="flex justify-center items-center gap-2 md:gap-4 mb-10 overflow-x-auto px-4">
        {pipeline.map((item, index) => {
          const current = index + 1;
          const isActive = step === current;
          const isCompleted = step > current;

          return (
            <div key={current} className="flex items-center gap-2 md:gap-4 flex-shrink-0">
              <div
                className={`
                  w-12 h-12 md:w-14 md:h-14 rounded-full flex flex-col items-center justify-center
                  text-sm font-semibold border-2 transition-all
                  ${
                    isActive
                      ? "border-blue-500 bg-blue-100 text-blue-700 shadow-md"
                      : isCompleted
                      ? "border-green-500 bg-green-100 text-green-700"
                      : "border-gray-300 bg-white text-gray-400"
                  }
                `}
              >
                <FontAwesomeIcon icon={item.icon} className="text-lg" />
              </div>

              {current < pipeline.length && (
                <div
                  className={`w-6 md:w-8 h-1 rounded-full transition-all ${
                    step > current ? "bg-green-500" : "bg-gray-300"
                  }`}
                ></div>
              )}
            </div>
          );
        })}
      </div>

      {/* MAIN CONTENT CARD */}
      <div className="flex justify-center">
        <div className="w-full max-w-2xl card p-8 md:p-12 animate-slide-up">

          {step === 1 && <Upload setStep={setStep} />}
          {step === 2 && <Preprocessing setStep={setStep} />}
          {step === 3 && <Split setStep={setStep} />}
          {step === 4 && (
            <ModelPicker setAccuracy={setAccuracy} setStep={setStep} />
          )}
          {step === 5 && <Results accuracy={accuracy} />}

        </div>
      </div>

      {/* FOOTER */}
      <div className="text-center mt-12 text-gray-600 text-sm">
        <p> Step {step} of {pipeline.length}: {pipeline[step - 1].name}</p>
      </div>

    </div>
  );
}
