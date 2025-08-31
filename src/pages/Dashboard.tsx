import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { storageManager, UserData } from "../utils/storage";
import { getPoseById } from "../utils/poses";
import {
  User,
  LogOut,
  Shield,
  Calendar,
  Users,
  Trash2,
  CheckCircle,
  Circle,
  X,
} from "lucide-react";

export function Dashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<string>("");
  const [userData, setUserData] = useState<UserData | null>(null);
  const [allUsers, setAllUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  // To-Do app state
  const [todos, setTodos] = useState<
    { text: string; done: boolean; id: string }[]
  >([]);
  const [todoInput, setTodoInput] = useState("");

  useEffect(() => {
    const username = sessionStorage.getItem("currentUser");
    if (!username) {
      navigate("/login");
      return;
    }
    setCurrentUser(username);
    loadUserData(username);
    // Load todos from localStorage
    const stored = localStorage.getItem(`todos_${username}`);
    if (stored) {
      setTodos(JSON.parse(stored));
    }
  }, [navigate]);
  // To-Do app handlers
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoInput.trim()) return;
    const newTodo = {
      text: todoInput.trim(),
      done: false,
      id: Date.now().toString(),
    };
    const updated = [...todos, newTodo];
    setTodos(updated);
    setTodoInput("");
    localStorage.setItem(`todos_${currentUser}`, JSON.stringify(updated));
  };

  const handleToggleTodo = (id: string) => {
    const updated = todos.map((todo) =>
      todo.id === id ? { ...todo, done: !todo.done } : todo
    );
    setTodos(updated);
    localStorage.setItem(`todos_${currentUser}`, JSON.stringify(updated));
  };

  const handleDeleteTodo = (id: string) => {
    const updated = todos.filter((todo) => todo.id !== id);
    setTodos(updated);
    localStorage.setItem(`todos_${currentUser}`, JSON.stringify(updated));
  };

  const loadUserData = async (username: string) => {
    try {
      const user = await storageManager.getUser(username);
      const users = await storageManager.getAllUsers();
      setUserData(user);
      setAllUsers(users);
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("currentUser");
    sessionStorage.removeItem("loginTime");
    navigate("/login");
  };

  const clearAllData = async () => {
    if (
      window.confirm(
        "Are you sure you want to clear all user data? This action cannot be undone."
      )
    ) {
      try {
        // Clear all user data from IndexedDB
        await storageManager.clearAllData();

        // Clear session storage
        sessionStorage.clear();

        // Don't clear localStorage completely as it might contain the API key
        sessionStorage.removeItem("currentUser");
        sessionStorage.removeItem("loginTime");

        // Redirect to registration
        navigate("/register");
      } catch (error) {
        console.error("Error clearing data:", error);
        alert("Error clearing data. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f] fade-in">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ff0055] mx-auto mb-4"></div>
          <p className="text-[#00ff9d] font-mono text-xl">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 fade-in">
      <header className="glass-panel max-w-4xl mx-auto mt-8 mb-8 p-6 rounded-3xl border border-[#ff0055] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Shield className="w-10 h-10 text-[#ff0055] mr-3" />
          <h1 className="text-3xl font-extrabold text-[#ff0055] font-mono tracking-wide">
            Authly Dashboard
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="neon-btn px-6 py-2 text-lg font-mono"
        >
          <LogOut className="w-6 h-6 mr-2" />
          Logout
        </button>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Profile Card */}
        <div className="lg:col-span-2">
          <div className="glass-panel p-6 rounded-2xl border border-[#00e5ff] mb-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center">
                <div className="w-20 h-20 bg-gradient-to-br from-[#ff0055] via-[#00ff9d] to-[#00e5ff] rounded-full flex items-center justify-center mr-4 animate-pulse">
                  <User className="w-10 h-10 text-[#fff]" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-[#00ff9d] font-mono">
                    Welcome, {currentUser}!
                  </h2>
                  <p className="text-[#f5f749] font-mono">
                    Logged in with pose authentication
                  </p>
                </div>
              </div>
            </div>

            {userData && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#f5f749] mb-2 font-mono">
                      Account Information
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center text-md">
                        <User className="w-5 h-5 text-[#00e5ff] mr-2" />
                        <span className="text-[#fff] font-mono">Username:</span>
                        <span className="ml-2 font-bold text-[#00ff9d] font-mono">
                          {userData.username}
                        </span>
                      </div>
                      <div className="flex items-center text-md">
                        <Calendar className="w-5 h-5 text-[#00e5ff] mr-2" />
                        <span className="text-[#fff] font-mono">Created:</span>
                        <span className="ml-2 font-bold text-[#f5f749] font-mono">
                          {new Date(userData.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center text-md">
                        <Shield className="w-5 h-5 text-[#00e5ff] mr-2" />
                        <span className="text-[#fff] font-mono">
                          Authentication:
                        </span>
                        <span className="ml-2 font-bold text-[#00ff9d] font-mono">
                          Pose-based
                        </span>
                      </div>
                      {userData.poseId && (
                        <div className="flex items-center text-md">
                          <Shield className="w-5 h-5 text-[#00e5ff] mr-2" />
                          <span className="text-[#fff] font-mono">
                            Registered Pose:
                          </span>
                          <span className="ml-2 font-bold text-[#00e5ff] font-mono">
                            {getPoseById(userData.poseId)?.description ||
                              "Unknown"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#f5f749] mb-2 font-mono">
                    Your Authentication Image
                  </h3>
                  <div className="w-48 h-48 rounded-xl overflow-hidden border-4 border-[#ff0055] shadow-lg">
                    <img
                      src={userData.imageData}
                      alt="Authentication pose"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats Card & To-Do App */}
        <div className="space-y-6">
          {/* To-Do App Card */}
          <div className="glass-panel p-6 rounded-2xl border border-[#00ff9d] mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#f5f749] font-mono">
                To-Do List
              </h3>
              <span className="text-xs text-[#00ff9d] font-mono">
                Stay productive!
              </span>
            </div>
            <form onSubmit={handleAddTodo} className="mb-4">
              <input
                type="text"
                value={todoInput}
                onChange={(e) => setTodoInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#181818] text-[#fff] border border-[#00ff9d] font-mono focus:outline-none mb-2"
                placeholder="Add a new task..."
              />
              <div className="flex justify-center">
                <button type="submit" className="neon-btn px-6 py-2 font-mono">
                  Add
                </button>
              </div>
            </form>
            <ul className="space-y-2">
              {todos.length === 0 && (
                <li className="text-[#888] font-mono">No tasks yet.</li>
              )}
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#181818] border border-[#00ff9d]"
                >
                  <button
                    onClick={() => handleToggleTodo(todo.id)}
                    className="mr-2"
                    title={todo.done ? "Mark as incomplete" : "Mark as done"}
                  >
                    {todo.done ? (
                      <CheckCircle className="w-5 h-5 text-[#00ff9d]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#888]" />
                    )}
                  </button>
                  <span
                    className={`flex-1 font-mono ${
                      todo.done ? "line-through text-[#888]" : "text-[#fff]"
                    }`}
                  >
                    {todo.text}
                  </span>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="ml-2"
                    title="Delete"
                  >
                    <X className="w-5 h-5 text-[#ff0055]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-[#00ff9d] mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#f5f749] font-mono">
                System Stats
              </h3>
              <Users className="w-8 h-8 text-[#00ff9d]" />
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[#fff] font-mono">Total Users</span>
                  <span className="text-2xl font-bold text-[#ff0055] font-mono">
                    {allUsers.length}
                  </span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[#fff] font-mono">Your Login Time</span>
                  <span className="text-md font-bold text-[#00ff9d] font-mono">
                    {sessionStorage.getItem("loginTime")
                      ? new Date(
                          sessionStorage.getItem("loginTime")!
                        ).toLocaleTimeString()
                      : "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions Card */}
          <div className="glass-panel p-6 rounded-2xl border border-[#ff0055] mb-8">
            <h3 className="text-lg font-bold text-[#f5f749] mb-4 font-mono">
              Actions
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/register")}
                className="neon-btn w-full text-lg font-mono"
                style={{
                  background: "linear-gradient(90deg, #00ff9d, #ff0055)",
                }}
              >
                Register New Account
              </button>
              <button
                onClick={clearAllData}
                className="neon-btn w-full text-lg font-mono"
                style={{
                  background: "linear-gradient(90deg, #ff0055, #f5f749)",
                }}
              >
                <Trash2 className="w-5 h-5 mr-2" />
                Clear All Data
              </button>
            </div>
          </div>

          {/* All Users List */}
          {allUsers.length > 1 && (
            <div className="glass-panel p-6 rounded-2xl border border-[#00e5ff] mb-8">
              <h3 className="text-lg font-bold text-[#f5f749] mb-4 font-mono">
                All Users
              </h3>
              <div className="space-y-2">
                {allUsers.map((user) => (
                  <div
                    key={user.username}
                    className={`p-3 rounded-xl border-2 font-mono ${
                      user.username === currentUser
                        ? "border-[#ff0055] bg-[#181818]"
                        : "border-[#00e5ff] bg-[#181818]"
                    }`}
                  >
                    <div className="flex items-center">
                      <User className="w-5 h-5 text-[#00ff9d] mr-2" />
                      <span className="font-bold text-[#fff]">
                        {user.username}
                      </span>
                      {user.username === currentUser && (
                        <span className="ml-2 text-xs bg-[#ff0055] text-white px-2 py-1 rounded">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#f5f749] mt-1">
                      Registered:{" "}
                      {new Date(user.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
