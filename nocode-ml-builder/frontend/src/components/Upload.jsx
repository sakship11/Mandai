import axios from "axios";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUpload,
  faCheckCircle,
  faExclamationTriangle,
  faLightbulb,
} from "@fortawesome/free-solid-svg-icons";

export default function Upload({ setStep }) {
  const [file, setFile] = useState(null);
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getErrorDetails = (errorMessage) => {
    const errorMap = {
      "No file uploaded": {
        title: "No File Selected",
        message: "Please select a file before uploading.",
        solution:
          "Click 'Select a file' and choose a CSV or Excel file from your computer.",
      },
      "Unsupported file format. Upload CSV or Excel only.": {
        title: "Unsupported File Format",
        message: "Only CSV and Excel files are supported.",
        solution: "Please upload a file with .csv, .xlsx, or .xls extension.",
      },
      "Uploaded file is empty": {
        title: "Empty File",
        message: "The uploaded file contains no data.",
        solution: "Check that your file has data rows and is not corrupted.",
      },
      "Failed to read dataset": {
        title: "File Reading Error",
        message: "Could not read the uploaded file.",
        solution:
          "Ensure the file is not corrupted and contains valid CSV/Excel data.",
      },
    };

    return (
      errorMap[errorMessage] || {
        title: "Upload Failed",
        message: errorMessage,
        solution: "Please check your file and try again.",
      }
    );
  };

  const upload = async () => {
    if (!file) {
      setError(getErrorDetails("No file uploaded"));
      return;
    }

    setLoading(true);
    setError(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await axios.post("http://localhost:5000/upload", form);
      setDatasetInfo(res.data);
      setError(null);
    } catch (err) {
      const backendError =
        err.response?.data?.error || "Upload failed. Please try again.";
      setError(getErrorDetails(backendError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center">
      <h2 className="text-3xl font-semibold text-gray-800 mb-8 flex items-center justify-center gap-2">
        <FontAwesomeIcon icon={faUpload} />
        Upload Dataset
      </h2>

      <div className="mb-6">
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => {
            setFile(e.target.files[0]);
            setError(null);
          }}
          className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:border-blue-500 outline-none cursor-pointer"
        />
        <p className="text-sm text-gray-500">
          Supported formats: CSV, Excel (.xlsx, .xls)
        </p>
      </div>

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

      <button
        onClick={upload}
        disabled={loading || !file}
        className={`w-full ${
          loading || !file
            ? "bg-gray-200 text-gray-400 cursor-not-allowed py-3 rounded-xl font-semibold"
            : "btn-primary"
        }`}
      >
        {loading ? "Loading..." : file ? "Load Dataset" : "Select a file"}
      </button>

      {datasetInfo && (
        <div className="mt-6 p-4 border border-green-300 rounded-lg bg-green-50 text-gray-800">
          <p className="font-semibold text-green-700 mb-3 flex items-center gap-2">
            <FontAwesomeIcon icon={faCheckCircle} />
            Dataset loaded successfully
          </p>
          <div className="space-y-2 text-sm text-left mb-4">
            <p>
              <strong>Rows:</strong> {datasetInfo.rows.toLocaleString()}
            </p>
            <p>
              <strong>Columns:</strong> {datasetInfo.columns}
            </p>
            <p>
              <strong>Features:</strong> {datasetInfo.column_names.join(", ")}
            </p>
          </div>
          <button
            onClick={() => setStep(2)}
            className="w-full py-3 bg-success-600 text-white rounded-xl hover:bg-success-700 transition font-semibold shadow-soft hover:shadow-medium"
          >
            Continue to Preprocessing →
          </button>
        </div>
      )}
    </div>
  );
}
