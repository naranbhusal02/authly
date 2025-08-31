import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";
import { Registration } from "./pages/Registration";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";

function App() {
  // Check login status
  const isLoggedIn =
    typeof window !== "undefined" && sessionStorage.getItem("currentUser");

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#0f0f0f]">
        {/* Navbar */}
        <nav className="navbar flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-4">
            <span className="authly-logo">Authly</span>
            <span className="text-[#00ff9d] font-bold text-lg ml-2">
              Hack Club
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to={isLoggedIn ? "/dashboard" : "/"} className="navbar-link">
              Home
            </Link>
            <Link to="/about" className="navbar-link">
              About
            </Link>
            {!isLoggedIn && (
              <Link to="/login" className="navbar-link">
                Login
              </Link>
            )}
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 fade-in">
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/register" element={<Registration />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/about"
              element={
                <div className="glass-panel max-w-xl mx-auto p-8 mt-8 text-center">
                  <h2 className="text-3xl font-bold text-[#ff0055] mb-4">
                    About Authly
                  </h2>
                  <p className="text-lg text-[#00e5ff] mb-2">
                    A fun hacker-themed pose authentication app built for Hack
                    Club.
                  </p>
                  <p className="text-[#f5f749]">
                    Bright colors, bold fonts, and playful vibes. Powered by
                    Gemini API.
                  </p>
                </div>
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="footer">
          Built with <span style={{ color: "#ff0055" }}>❤️</span> for Hack Club
          by naranbhusal02. Stay curious, stay hacking!
        </footer>
      </div>
    </Router>
  );
}

// Home page redirect logic
function HomeRedirect() {
  const isLoggedIn =
    typeof window !== "undefined" && sessionStorage.getItem("currentUser");
  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <div className="glass-panel max-w-xl mx-auto p-8 mt-8 text-center">
      <h2 className="text-3xl font-bold text-[#ff0055] mb-4">
        Welcome to Authly!
      </h2>
      <p className="text-lg text-[#00e5ff] mb-2">
        A hacker-themed authentication app for Hack Club.
      </p>
      <p className="text-[#f5f749] mb-6">
        Login with your pose and join the fun.
      </p>
      <Link to="/login" className="neon-btn px-8 py-3 text-lg font-mono">
        Login to get started
      </Link>
    </div>
  );
}

export default App;
/*



9999                     99                          99 99 
99 99                    99                          99      99
99  99                   99                          99         99
99   99                  99                          99            99
99    99                 99                          99                99
99     99                99                          99                   99
99      99               99                          99                      99
99       99              99                          99                   99
99        99             99                          99                99
99         99            99                          99            99
99          99           99                          99        99 
99           99          99                          99      99
99            99         99                          99        99
99             99        99                          99            99
99              99       99                          99                99
99               99      99                          99                   99
99                99     99                          99                      99
99                 99    99                          99                   99
99                  99   99                          99                99
99                   99  99                          99            99
99                    99 99                          99       99
99                     9999                          99   9999

*/
