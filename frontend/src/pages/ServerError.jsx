import { Link, useNavigate } from "react-router";
import { FaArrowLeft } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useAuth } from "../hooks/authHook";

function ServerError() {
  const { user, checkAuth } = useAuth();
  const navigate = useNavigate();
  const [retrying, setRetrying] = useState(false);
  const isRateLimited = user.status === "rate limited";

  async function handleRetry() {
  setRetrying(true);
  try {
    const status = await checkAuth();
    if (status === "authenticated") {
      navigate("/", { replace: true });
    } else if (status === "unauthenticated") {
      navigate("/login", { replace: true });
    } 
  } finally {
    setRetrying(false);
  }
}

  useEffect(() => {
    async function retryAuthOnLoad() {
      const status = await checkAuth();
      if (status === "authenticated") {
        navigate("/", { replace: true });
      }
    }

    retryAuthOnLoad();
  }, [checkAuth, navigate]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-black px-4 text-white">
      <div className="text-center">
        <p className="text-lg font-medium tracking-wider text-amber-400">
          {isRateLimited ? "TOO MANY REQUESTS" : "SERVER ERROR"}
        </p>

        <h1 className="mt-4 text-8xl font-bold tracking-tight text-zinc-100">
          {isRateLimited ? "429" : "500"}
        </h1>

        <p className="mt-2 text-lg font-medium text-zinc-300">
          {isRateLimited ? "Try again in a moment." : "Something went wrong."}
        </p>

        <p className="mt-6 text-base leading-relaxed text-zinc-400">
          {isRateLimited
            ? "You've made too many requests. Please wait before trying again."
            : "The server couldn't complete your request. Please try again later."}
        </p>

        <button
          type="button"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-amber-400 transition-colors hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={handleRetry}
          disabled={retrying}
        >
          <FaArrowLeft className="text-xs" aria-hidden="true" />
          {retrying ? "Checking..." : "Retry"}
        </button>
        <Link to="/login" className="mt-4 px-10 inline-flex items-center gap-2 text-sm font-medium text-amber-400 transition-colors hover:text-amber-300">
          Login
        </Link>
      </div>
    </div>
  );
}

export default ServerError;