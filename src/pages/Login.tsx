import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImageUpload } from "../components/ImageUpload";
// ...existing code...
import { geminiService } from "../utils/gemini";
import { storageManager } from "../utils/storage";
import { getPoseById } from "../utils/poses";
import { LogIn, AlertCircle, Loader, User } from "lucide-react";

export function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // ...existing code...
  const [userPoseInfo, setUserPoseInfo] = useState<any>(null);

  // ...existing code...

  const handleImageSelect = (file: File) => {
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    setError("");
  };

  // ...existing code...

  const handleUsernameChange = async (newUsername: string) => {
    setUsername(newUsername);
    setError("");

    if (newUsername.trim()) {
      try {
        const userData = await storageManager.getUser(newUsername.trim());
        if (userData) {
          const poseData = getPoseById(userData.poseId);
          setUserPoseInfo({ userData, poseData });
        } else {
          setUserPoseInfo(null);
        }
      } catch (error) {
        console.error("Error checking user:", error);
        setUserPoseInfo(null);
      }
    } else {
      setUserPoseInfo(null);
    }
  };

  const handleLogin = async () => {
    if (!selectedImage || !username.trim()) {
      setError("Please provide both username and image.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("Starting login for username:", username.trim());

      // Get user data from storage
      const userData = await storageManager.getUser(username.trim());
      if (!userData) {
        setError("Username not found. Please register first.");
        setLoading(false);
        return;
      }

      // Compare uploaded image file with stored image file (base64)
      const getBase64 = (file: File) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      const uploadedBase64 = await getBase64(selectedImage);
      if (uploadedBase64 !== userData.imageData) {
        setError(
          "Authentication failed. You must use the exact same image file as during registration."
        );
        setLoading(false);
        return;
      }

      // Store login session
      sessionStorage.setItem("currentUser", username.trim());
      sessionStorage.setItem("loginTime", new Date().toISOString());
      console.log("Login successful, redirecting to dashboard");

      // Navigate to dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f] px-4 fade-in">
      <div className="glass-panel max-w-md w-full mx-auto p-8 shadow-2xl rounded-3xl border border-[#ff0055]">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 bg-gradient-to-br from-[#ff0055] via-[#00ff9d] to-[#00e5ff] animate-pulse">
            <LogIn className="w-12 h-12 text-[#fff] drop-shadow-lg" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#ff0055] tracking-wide font-mono">
            Welcome Hacker!
          </h1>
          <p className="text-[#00ff9d] mt-2 text-lg font-mono">
            Login with your pose authentication
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="username"
              className="block text-md font-bold text-[#f5f749] mb-2 font-mono"
            >
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-6 h-6 text-[#00e5ff]" />
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                placeholder="Enter your username"
                className="w-full pl-10 pr-3 py-3 rounded-xl bg-[#181818] text-[#fff] border-2 border-[#ff0055] focus:ring-2 focus:ring-[#00ff9d] font-mono text-lg"
                disabled={loading}
                autoComplete="off"
              />
            </div>
            {userPoseInfo && userPoseInfo.poseData && (
              <div className="mt-2 p-3 rounded-xl bg-[#1a1a1a] border border-[#00ff9d]">
                <p className="text-md text-[#00ff9d] font-bold font-mono">
                  <strong>Your registered pose:</strong>{" "}
                  {userPoseInfo.poseData.description}
                </p>
                <p className="text-xs text-[#00e5ff] mt-1 font-mono">
                  {userPoseInfo.poseData.detailedDescription}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-md font-bold text-[#f5f749] mb-2 font-mono">
              Upload Your Authentication Image
            </label>
            <p className="text-xs text-[#00e5ff] mb-3 font-mono">
              Upload an image with the same pose you used during registration
            </p>
            <ImageUpload
              onImageSelect={handleImageSelect}
              preview={imagePreview}
              disabled={loading}
              className=""
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={loading || !selectedImage || !username.trim()}
            className="neon-btn w-full flex items-center justify-center mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader className="w-6 h-6 mr-2 animate-spin text-[#f5f749]" />
                Authenticating...
              </>
            ) : (
              "Login"
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-[#2a0000] border border-[#ff0055] flex items-start">
            <AlertCircle className="w-6 h-6 text-[#ff0055] mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-md text-[#ff0055] font-mono">{error}</p>
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate("/register")}
            className="neon-btn px-6 py-2 text-lg font-mono"
            style={{ background: "linear-gradient(90deg, #00ff9d, #ff0055)" }}
          >
            Don't have an account? Register here
          </button>
        </div>
      </div>
    </div>
  );
}
