import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import AuthPage from "./pages/AuthPage";
import SharedMoodboard from "./pages/SharedMoodboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/moodboard/:id" element={<SharedMoodboard />} />
        <Route path="/*" element={
          <ClerkAuthProvider>
            <Routes>
              <Route path="/admin" element={<Admin />} />
              <Route path="/sign-in/*" element={<AuthPage mode="in" />} />
              <Route path="/sign-up/*" element={<AuthPage mode="up" />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </ClerkAuthProvider>
        } />
      </Routes>
      <Toaster position="bottom-center" />
    </BrowserRouter>
  );
}

export default App;
