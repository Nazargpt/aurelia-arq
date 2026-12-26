import { SignIn, SignUp } from "@clerk/react";
import { Link } from "react-router-dom";
import { Wordmark } from "../site/Brand";
import { IMG } from "../site/content";

export default function AuthPage({ mode = "in" }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ivory">
      <div className="hidden lg:block relative">
        <img src={IMG.table} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-plum/50" />
        <p className="absolute bottom-12 left-12 font-display text-5xl text-ivory font-light tracking-[0.14em] uppercase">Acceso<br />estudio</p>
      </div>
      <div className="flex flex-col items-center justify-center px-4 py-12 gap-10">
        <Link to="/" data-testid="auth-home-link"><Wordmark /></Link>
        {mode === "in"
          ? <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
          : <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />}
      </div>
    </div>
  );
}
