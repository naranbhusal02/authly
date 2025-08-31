import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImageUpload } from "../components/ImageUpload";
// ...existing code...
import { geminiService } from "../utils/gemini";
import { storageManager } from "../utils/storage";
import { getRandomPose, PoseData } from "../utils/poses";
import { UserPlus, CheckCircle, AlertCircle, Loader } from "lucide-react";

export function Registration() {
  const navigate = useNavigate();
  const [step, setStep] = useState<
    "upload" | "verify" | "username" | "complete"
  >("upload");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verificationResult, setVerificationResult] = useState<any>(null);
  // ...existing code...
  const [currentPose, setCurrentPose] = useState<PoseData | null>(null);

  React.useEffect(() => {
    setCurrentPose(getRandomPose());
  }, []);

  const handleImageSelect = (file: File) => {
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    setError("");
  };

  // ...existing code...

  const verifyPose = async () => {
    if (!selectedImage || !currentPose) return;

    setLoading(true);
    setError("");

    try {
      const result = await geminiService.verifyPoseMatch(
        selectedImage,
        currentPose.verificationPrompt
      );
      setVerificationResult(result);

      if (result.matches && result.confidence >= 70) {
        setStep("username");
      } else {
        setError(
          `Pose verification failed. ${result.description}. Please try again with the correct pose.`
        );
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegistration = async () => {
    if (!selectedImage || !username.trim() || !currentPose) return;

    setLoading(true);
    setError("");

    try {
      console.log("Starting registration for username:", username.trim());

      // Check if username already exists
      const userExists = await storageManager.userExists(username.trim());
      if (userExists) {
        setError("Username already exists. Please choose a different one.");
        setLoading(false);
        return;
      }

      // Generate image signature
      console.log("Generating image signature...");
      const imageSignature = await geminiService.generateImageSignature(
        selectedImage
      );
      console.log("Image signature generated");

      // Save user data
      const userData = {
        username: username.trim(),
        imageSignature,
        imageData: imagePreview,
        poseId: currentPose.id,
        createdAt: new Date(),
      };

      console.log("Saving user data to IndexedDB...");
      await storageManager.saveUser(userData);
      console.log("User data saved successfully");

      setStep("complete");
    } catch (error) {
      console.error("Registration error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetAndGoToLogin = () => {
    navigate("/login");
  };

  const generateNewPose = () => {
    setCurrentPose(getRandomPose());
    setSelectedImage(null);
    setImagePreview("");
    setError("");
    setVerificationResult(null);
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f] px-4 fade-in">
      <div className="glass-panel max-w-md w-full mx-auto p-8 shadow-2xl rounded-3xl border border-[#ff0055]">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 bg-gradient-to-br from-[#ff0055] via-[#00ff9d] to-[#00e5ff] animate-pulse">
            <UserPlus className="w-12 h-12 text-[#fff] drop-shadow-lg" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#ff0055] tracking-wide font-mono">
            Create Account
          </h1>
          <p className="text-[#00ff9d] mt-2 text-lg font-mono">
            Register with pose authentication
          </p>
        </div>

        {step === "upload" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#f5f749] mb-3 font-mono">
                Step 1: Learn the Pose
              </h3>
              {currentPose && (
                <div className="rounded-xl bg-[#181818] p-4 mb-4 border border-[#00e5ff]">
                  <p className="text-md text-[#00ff9d] text-center font-bold font-mono mb-2">
                    {currentPose.description}
                  </p>
                  <p className="text-xs text-[#00e5ff] text-center font-mono">
                    {currentPose.detailedDescription}
                  </p>
                  <button
                    onClick={generateNewPose}
                    className="neon-btn w-full mt-3 text-sm font-mono"
                    style={{
                      background: "linear-gradient(90deg, #00ff9d, #ff0055)",
                    }}
                  >
                    Generate Different Pose
                  </button>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-lg font-bold text-[#f5f749] mb-3 font-mono">
                Step 2: Upload Your Photo
              </h3>
              <ImageUpload
                onImageSelect={handleImageSelect}
                preview={imagePreview}
                disabled={loading}
                className=""
              />
            </div>

            {selectedImage && (
              <button
                onClick={verifyPose}
                disabled={loading}
                className="neon-btn w-full flex items-center justify-center mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader className="w-6 h-6 mr-2 animate-spin text-[#f5f749]" />
                    Verifying Pose...
                  </>
                ) : (
                  "Verify Pose"
                )}
              </button>
            )}
          </div>
        )}

        {step === "username" && (
          <div className="space-y-6">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-[#00ff9d] mx-auto mb-4" />
              <h3 className="text-lg font-bold text-[#f5f749] font-mono">
                Pose Verified!
              </h3>
              <p className="text-[#00e5ff] font-mono">
                Confidence: {verificationResult?.confidence}%
              </p>
            </div>

            <div>
              <label
                htmlFor="username"
                className="block text-md font-bold text-[#f5f749] mb-2 font-mono"
              >
                Choose a Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full px-4 py-3 rounded-xl bg-[#181818] text-[#fff] border-2 border-[#ff0055] focus:ring-2 focus:ring-[#00ff9d] font-mono text-lg"
                disabled={loading}
                autoComplete="off"
              />
            </div>

            <button
              onClick={handleRegistration}
              disabled={loading || !username.trim()}
              className="neon-btn w-full flex items-center justify-center mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader className="w-6 h-6 mr-2 animate-spin text-[#f5f749]" />
                  Creating Account...
                </>
              ) : (
                "Complete Registration"
              )}
            </button>
          </div>
        )}

        {step === "complete" && (
          <div className="text-center space-y-6">
            <CheckCircle className="w-20 h-20 text-[#00ff9d] mx-auto" />
            <div>
              <h3 className="text-xl font-bold text-[#ff0055] font-mono">
                Registration Complete!
              </h3>
              <p className="text-[#f5f749] mt-2 font-mono">
                Account created successfully for {username}
              </p>
            </div>
            <button
              onClick={resetAndGoToLogin}
              className="neon-btn w-full mt-2 text-lg font-mono"
              style={{ background: "linear-gradient(90deg, #00ff9d, #ff0055)" }}
            >
              Go to Login
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-[#2a0000] border border-[#ff0055] flex items-start">
            <AlertCircle className="w-6 h-6 text-[#ff0055] mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-md text-[#ff0055] font-mono">{error}</p>
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate("/login")}
            className="neon-btn px-6 py-2 text-lg font-mono"
            style={{ background: "linear-gradient(90deg, #00ff9d, #ff0055)" }}
          >
            Already have an account? Login here
          </button>
        </div>
      </div>
    </div>
  );
}
