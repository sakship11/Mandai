import axios from "axios";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faRobot,
  faExclamationTriangle,
  faLightbulb,
} from "@fortawesome/free-solid-svg-icons";

export default function ModelPicker({ setAccuracy, setStep }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  const getErrorDetails = (errorMessage) => {
    const errorMap = {
      "Complete all previous steps first": {
        title: "Incomplete Pipeline",
        message:
          "You must complete all previous steps before training a model.",
        solution: "Go through Upload → Preprocess → Split steps in order.",
      },
      "Target column must have at least two classes": {
        title: "Insufficient Target Classes",
        message:
          "Your target column must have at least 2 different values for classification.",
        solution:
          "Ensure your dataset has multiple classes in the target column.",
      },
      "Training failed": {
        title: "Training Error",
        message: "Model training failed due to data or configuration issues.",
        solution:
          "Check your data preprocessing and ensure features are properly scaled.",
      },
    };

    return (
      errorMap[errorMessage] || {
        title: "Training Failed",
        message: errorMessage,
        solution: "Please check your data and try again.",
      }
    );
  };

  const train = async (model) => {
    setLoading(true);
    setError(null);
    setSelected(model);

    try {
      const res = await axios.post("http://localhost:5000/train", { model });
      setAccuracy(res.data.accuracy);
      setTimeout(() => setStep(5), 800);
    } catch (err) {
      const backendError = err.response?.data?.error || "Training failed";
      setError(getErrorDetails(backendError));
      setSelected(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center">
      <h2 className="text-3xl font-semibold text-gray-800 mb-2 flex items-center justify-center gap-2">
        <FontAwesomeIcon icon={faRobot} />
        Choose Model
      </h2>
      <p className="text-gray-600 mb-8 text-sm">
        Select a machine learning model to train
      </p>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-300 rounded-lg text-left">
          <div className="flex items-center mb-2">
            <FontAwesomeIcon
              icon={faExclamationTriangle}
              className="text-red-600 text-lg mr-2"
            />
            <h3 className="text-red-800 font-semibold">{error.title}</h3>
          </div>
          <p className="text-red-700 text-sm mb-3">{error.message}</p>
          <div className="bg-red-100 p-3 rounded border-l-4 border-red-400">
            <p className="text-red-800 text-sm">
              <FontAwesomeIcon icon={faLightbulb} className="mr-1" />
              <strong>Solution:</strong> {error.solution}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Logistic Regression */}
        <button
          onClick={() => train("logistic")}
          disabled={loading}
          className={`
            w-full p-4 rounded-xl font-semibold transition border
            ${
              loading
                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                : selected === "logistic"
                ? "bg-blue-100 border-blue-500 text-blue-700"
                : "border-gray-400 text-gray-700 hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50"
            }
          `}
        >
          {loading && selected === "logistic"
            ? "Training..."
            : "📈 Logistic Regression"}
          <p className="text-xs text-gray-600 mt-1">
            Best for binary/multi-class classification with linear relationships
          </p>
        </button>

        {/* Decision Tree */}
        <button
          onClick={() => train("tree")}
          disabled={loading}
          className={`
            w-full p-4 rounded-xl font-semibold transition border
            ${
              loading
                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                : selected === "tree"
                ? "bg-blue-100 border-blue-500 text-blue-700"
                : "border-gray-400 text-gray-700 hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50"
            }
          `}
        >
          {loading && selected === "tree" ? "Training..." : "🌳 Decision Tree"}
          <p className="text-xs text-gray-600 mt-1">
            Great for non-linear patterns and easy to interpret
          </p>
        </button>
      </div>
    </div>
  );
}
