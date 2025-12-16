import axios from "axios";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faScissors,
  faExclamationTriangle,
  faLightbulb,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";

export default function Split({ setStep }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [splitInfo, setSplitInfo] = useState(null);
  const [selected, setSelected] = useState(null);

  const getErrorDetails = (errorMessage) => {
    const errorMap = {
      "Preprocess dataset first": {
        title: "Preprocessing Required",
        message: "You must preprocess your data before splitting it.",
        solution:
          "Go back to the Preprocessing step and apply a scaling method to your data.",
      },
      "Split failed": {
        title: "Split Error",
        message: "Could not split the dataset into training and testing sets.",
        solution:
          "Ensure your dataset has enough samples (at least 2) and try again.",
      },
    };

    return (
      errorMap[errorMessage] || {
        title: "Split Failed",
        message: errorMessage,
        solution: "Please check your data and try again.",
      }
    );
  };

  const split = async (ratio) => {
    setLoading(true);
    setError(null);
    setSelected(ratio);

    try {
      const res = await axios.post("http://localhost:5000/split", { ratio });
      setSplitInfo(res.data);
    } catch (err) {
      const backendError = err.response?.data?.error || "Split failed";
      setError(getErrorDetails(backendError));
      setSelected(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center">
      <h2 className="text-3xl font-semibold text-gray-800 mb-2 flex items-center justify-center gap-2">
        <FontAwesomeIcon icon={faScissors} />
        Train/Test Split
      </h2>
      <p className="text-gray-600 mb-8 text-sm">
        Choose how to divide your data for training and testing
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

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* 70/30 */}
        <button
          onClick={() => split(0.7)}
          disabled={loading}
          className={`
            p-4 rounded-xl font-semibold transition border
            ${
              loading
                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                : selected === 0.7
                ? "bg-blue-100 border-blue-500 text-blue-700"
                : "border-gray-400 text-gray-700 hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50"
            }
          `}
        >
          {loading && selected === 0.7 ? "..." : "70% / 30%"}
          <p className="text-xs text-gray-600 mt-1">More training data</p>
        </button>

        {/* 80/20 */}
        <button
          onClick={() => split(0.8)}
          disabled={loading}
          className={`
            p-4 rounded-xl font-semibold transition border
            ${
              loading
                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                : selected === 0.8
                ? "bg-blue-100 border-blue-500 text-blue-700"
                : "border-gray-400 text-gray-700 hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50"
            }
          `}
        >
          {loading && selected === 0.8 ? "..." : "80% / 20%"}
          <p className="text-xs text-gray-600 mt-1">Standard split</p>
        </button>
      </div>

      {splitInfo && (
        <div className="p-4 border border-green-300 rounded-lg bg-green-50 text-gray-800">
          <p className="font-semibold text-green-700 mb-3 flex items-center gap-2">
            <FontAwesomeIcon icon={faCheckCircle} />
            Data split successfully
          </p>
          <div className="space-y-2 text-sm text-left mb-4">
            <p>
              <strong>Training samples:</strong>{" "}
              {splitInfo.train_samples.toLocaleString()}
            </p>
            <p>
              <strong>Testing samples:</strong>{" "}
              {splitInfo.test_samples.toLocaleString()}
            </p>
          </div>
          <button
            onClick={() => setStep(4)}
            className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Continue to Model Selection →
          </button>
        </div>
      )}
    </div>
  );
}
