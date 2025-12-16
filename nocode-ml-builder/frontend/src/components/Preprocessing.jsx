import axios from "axios";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWrench,
  faExclamationTriangle,
  faLightbulb,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";

export default function Preprocessing({ setStep }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [completed, setCompleted] = useState(false);

  const getErrorDetails = (errorMessage) => {
    const errorMap = {
      "Upload dataset first": {
        title: "No Dataset Found",
        message: "Please upload a dataset first before preprocessing.",
        solution: "Go back to the Upload step and select a CSV or Excel file.",
      },
      "No valid feature columns after preprocessing": {
        title: "No Valid Features Found",
        message:
          "Your dataset doesn't have any valid feature columns for training.",
        solution:
          "Check that your dataset has numeric columns (not just the target column) and that features have varying values.",
      },
      "Target column must have at least two different values": {
        title: "Insufficient Target Classes",
        message:
          "Your target column (last column) must have at least 2 different values for classification.",
        solution:
          "Ensure your target variable has multiple classes (e.g., not all 0s or all 1s).",
      },
      "Preprocessing failed": {
        title: "Processing Error",
        message: "An unexpected error occurred while preprocessing your data.",
        solution:
          "Check your data format and try again. Ensure all feature columns contain numeric values.",
      },
    };

    return (
      errorMap[errorMessage] || {
        title: "Unknown Error",
        message: errorMessage,
        solution: "Please check your data and try again.",
      }
    );
  };

  const apply = async (method) => {
    setLoading(true);
    setError(null);
    setSelected(method);

    try {
      await axios.post("http://localhost:5000/preprocess", { method });
      setCompleted(true);
    } catch (err) {
      const backendError = err.response?.data?.error || "Preprocessing failed";
      setError(getErrorDetails(backendError));
      setSelected(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center">
      <h2 className="text-3xl font-semibold text-gray-800 mb-2 flex items-center justify-center gap-2">
        <FontAwesomeIcon icon={faWrench} />
        Data Preprocessing
      </h2>
      <p className="text-gray-600 mb-8 text-sm">
        Choose a scaling method to normalize your features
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
        {/* Standard Scaler */}
        <button
          onClick={() => apply("standard")}
          disabled={loading}
          className={`
            w-full p-4 rounded-xl font-semibold transition border
            ${
              loading
                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                : selected === "standard"
                ? "bg-blue-100 border-blue-500 text-blue-700"
                : "border-gray-400 text-gray-700 hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50"
            }
          `}
        >
          {loading && selected === "standard"
            ? "Processing..."
            : "📏 Standard Scaler"}
          <p className="text-xs text-gray-600 mt-1">
            Scales features to mean=0, std=1 (best for normally distributed
            data)
          </p>
        </button>

        {/* Min-Max Normalization */}
        <button
          onClick={() => apply("normalize")}
          disabled={loading}
          className={`
            w-full p-4 rounded-xl font-semibold transition border
            ${
              loading
                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                : selected === "normalize"
                ? "bg-blue-100 border-blue-500 text-blue-700"
                : "border-gray-400 text-gray-700 hover:border-gray-700 hover:text-gray-900 hover:bg-gray-50"
            }
          `}
        >
          {loading && selected === "normalize"
            ? "Processing..."
            : " Min-Max Normalization"}
          <p className="text-xs text-gray-600 mt-1">
            Scales features to range [0, 1] (useful for bounded data)
          </p>
        </button>
      </div>

      {completed && (
        <div className="mt-6 p-4 border border-green-300 rounded-lg bg-green-50 text-gray-800">
          <p className="font-semibold text-green-700 mb-3 flex items-center gap-2">
            <FontAwesomeIcon icon={faCheckCircle} />
            Data preprocessing completed
          </p>
          <p className="text-sm text-gray-600 mb-4">
            Your data has been scaled using the{" "}
            {selected === "standard"
              ? "Standard Scaler"
              : "Min-Max Normalization"}{" "}
            method.
          </p>
          <button
            onClick={() => setStep(3)}
            className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Continue to Split Data →
          </button>
        </div>
      )}
    </div>
  );
}
