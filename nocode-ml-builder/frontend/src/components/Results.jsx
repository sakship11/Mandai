import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrophy,
  faThumbsUp,
  faHandshake,
  faChartBar,
  faCheckCircle,
  faRedo,
} from "@fortawesome/free-solid-svg-icons";

export default function Results({ accuracy }) {
  const getPerformanceLevel = (acc) => {
    if (acc >= 90)
      return { level: "Excellent", icon: faTrophy, color: "text-green-600" };
    if (acc >= 80)
      return { level: "Good", icon: faThumbsUp, color: "text-green-500" };
    if (acc >= 70)
      return { level: "Fair", icon: faHandshake, color: "text-yellow-500" };
    return {
      level: "Needs Improvement",
      icon: faChartBar,
      color: "text-orange-500",
    };
  };

  const performance = getPerformanceLevel(accuracy);

  return (
    <div className="text-center">
      <h2 className="text-3xl font-semibold text-gray-800 mb-8 flex items-center justify-center gap-2">
        <FontAwesomeIcon icon={faCheckCircle} />
        Pipeline Complete
      </h2>

      <div className="mb-8 p-6 border-2 border-blue-300 rounded-xl bg-blue-50">
        <p className="text-gray-600 text-sm mb-3">Model Accuracy</p>
        <div className="flex items-baseline justify-center">
          <span className={`text-5xl font-bold ${performance.color}`}>
            {accuracy}%
          </span>
        </div>
        <p
          className={`text-lg font-semibold ${performance.color} mt-3 flex items-center justify-center gap-2`}
        >
          <FontAwesomeIcon icon={performance.icon} />
          {performance.level}
        </p>
      </div>

      {/* Performance Bar */}
      <div className="mb-8">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              accuracy >= 90
                ? "bg-green-600"
                : accuracy >= 80
                ? "bg-green-500"
                : accuracy >= 70
                ? "bg-yellow-500"
                : "bg-orange-500"
            }`}
            style={{ width: `${accuracy}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-8 p-4 border border-gray-300 rounded-lg bg-gray-50 text-left">
        <p className="text-gray-700 text-sm">
          <strong>Summary:</strong> Your model successfully completed the
          training pipeline with an accuracy of <strong>{accuracy}%</strong>.
          This means the model correctly classifies {accuracy}% of the test
          data.
        </p>
      </div>

      <button
        onClick={() => window.location.reload()}
        className="
          px-8 py-3 rounded-xl
          border border-gray-400
          text-gray-700 font-semibold
          hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50
          transition
        "
      >
        <FontAwesomeIcon icon={faRedo} className="mr-2" />
        Run Another Pipeline
      </button>
    </div>
  );
}
