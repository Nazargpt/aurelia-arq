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
        <p className="absolute bottom-12 left-12 font-display text-5xl text-ivory">Acceso<br />estudio</p>
      </div>
      <div className="flex flex-col items-center justify-center px-4 py-12 gap-10">
        <Link to="/" data-testid="auth-home-link"><Wordmark /></Link>
        <div data-testid="auth-help" className="max-w-sm text-center text-ink/80 leading-relaxed">
          <p className="eyebrow text-plum mb-2">{mode === "in" ? "Ingreso al panel" : "Crear cuenta del panel"}</p>
          <p>No hay un usuario y contraseña ya creados: cada una crea su cuenta con su email habilitado y elige su propia contraseña (o entra con Google usando ese mismo email).</p>
          {mode === "in"
            ? <Link data-testid="auth-go-signup" to="/sign-up" className="inline-block mt-3 underline underline-offset-4 text-plum">Es mi primera vez: crear mi cuenta</Link>
            : <Link data-testid="auth-go-signin" to="/sign-in" className="inline-block mt-3 underline underline-offset-4 text-plum">Ya tengo cuenta: ingresar</Link>}
        </div>
        {mode === "in"
          ? <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
          : <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />}
      </div>
    </div>
  );
}
