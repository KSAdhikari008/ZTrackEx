import { Link, Navigate, useNavigate } from "react-router";
import { register } from "../services/authService";
import { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { useAuth } from "../hooks/authHook";

function Register() {

  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState([]);

  const { user, setUser } = useAuth();
  const navigate = useNavigate();


  // while authCheck in AuthProvider resolves.
  if(user.status === 'loading'){
    return (
      <div className="container box-border text-text-primary bg-bg-primary min-h-dvh w-full flex items-center justify-center">
        <p className="animate-pulse text-text-secondary">Loading...</p>
      </div>
    );
  }

  // for logged in users accessing /register url..
  if (user.status === "authenticated") {
    return <Navigate to='/' replace />;
  }


  async function handleRegistration(e) {
    e.preventDefault()

    if(loading) return

    setFormErrors([])
    // returns a FormData object, not a normal JS obj.
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData.entries())

    if (data.password !== data.confirmPassword) {
      setFormErrors(["Passwords do not match."])
      return
    }

    setLoading(true)

    try {
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...payload } = data
      const response = await register(payload)
      const userStatus = {status: 'authenticated', ...response.data?.user};
      setUser(userStatus);
      // Redirect to / ,replace history entry so navigatig backwards to register in not allowed.
      navigate('/', { replace: true })

    } catch (err) {

      
      if(err.response) {   // Server responded with an HTTP error.
        const status = err.response.status
        const message = err.response.data?.message

        if (status === 400) {
          const validationErrors = err.response?.data?.errors;

          if (Array.isArray(validationErrors)) {
            setFormErrors(validationErrors.map((e) => e.message));
          } else {
            setFormErrors(["Please check your registration details."]);
          }
        } else if (status === 409) {  // name/email already in use

          setFormErrors([message]);
        } else if (status >= 500) {
          setFormErrors(["Server error. Please try again later."]);
          console.error(err);
        } else {
          setFormErrors([
            message ||
              "Registration failed. Please try again.",
          ]);
        }
      }else if(err.request){   // Request was sent, but no response was received.
        setFormErrors([ "No response from the server. Check your connection."]);
      }else{        // Error occurred while setting up the request.
        setFormErrors(['Something went wrong. Please try again.'])
      }
    }finally{
      setLoading(false);
    }
  }


  return (
    <div className="container box-border text-text-primary bg-bg-primary min-h-dvh w-full flex flex-col justify-center gap-y-4 p-4 md:flex-row md:gap-10">
      <div className="brandSection text-trackex-theme flex justify-between items-center md:flex-col font-mono tracking-tight box-border p-2 px-4 font-bold text-3xl border-4 border-border-contrast dark:border-border rounded-lg ">
        <div className="brand">TrackEx</div>
        <a
          href="https://github.com/KSAdhikari008/ZTrackEx"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub Repository"
          className="text-text-primary hover:text-trackex-theme transition-colors"
        >
          <FaGithub className="md:mb-2 text-2xl md:text-3xl" />
        </a>
      </div>
      <div className="formContainer box-border border-4 border-border-contrast dark:border-border rounded-lg p-5 ">
        <div className="headings ">
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary  ">
            Your finances, organized.
          </h1>
          <p className="mt-1 text-md leading-tight text-text-muted">
            Track expenses and keep your spending in check.
          </p>
        </div>
        <form onSubmit={handleRegistration} className="form my-5 ">
          <label className="fullname inline-block mb-1 pl-1 text-text-primary text-auth md:text-auth-md " htmlFor="username"> 
            Username
          </label>
          <input
            type="text"
            name="username"
            id="username"
            placeholder="John Doe"
            autoComplete="username"
            required
            minLength={3}
            maxLength={20}
            className="border-2 border-border-contrast text-text-primary placeholder:text-text-muted rounded-md h-10 w-full box-border py-5 px-3 mb-3 "
          />
          <label className="email inline-block mb-1 pl-1 text-text-primary text-auth md:text-auth-md" htmlFor="email">
            Email
          </label>
          <input
            type="email"
            name="email"
            id="email"
            placeholder="john@example.com"
            autoComplete="email"
            required
            maxLength={254}
            className="border-2 border-border-contrast text-text-primary placeholder:text-text-muted rounded-md h-10 w-full box-border py-5 px-3 mb-3 "
          />
          <label className="pswd inline-block mb-1 pl-1 text-text-primary text-auth md:text-auth-md" htmlFor="password">
            Password
          </label>
          <input
            type="password"
            name="password"
            id="password"
            placeholder="••••••••"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={64}
            className="border-2 border-border-contrast text-text-primary placeholder:text-text-muted rounded-md h-10 w-full box-border py-5 px-3 mb-2 "
          />
          <div className="pswdFormat font-normal text-sm/snug text-text-secondary mb-2 ">
            At least 8 characters with uppercase, lowercase, and special
            characters
          </div>

          <label className="confirmPswd inline-block mb-1 pl-1 text-text-primary text-auth md:text-auth-md" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <input
            type="password"
            name="confirmPassword"
            id="confirmPassword"
            placeholder="••••••••"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={64}
            className="border-2 border-border-contrast text-text-primary placeholder:text-text-muted rounded-md h-10 w-full box-border py-5 px-3 mb-3 "
          />


          {
            formErrors.length > 0 && (
              <div className="formErrors text-[#ed4700f3] dark:text-[#ff4d00f3] pt-2 text-md font-medium ">
                {formErrors.map((err, i) => (
                  <p className=" pb-1 " key={i} >{err}</p>
                ))}
              </div>
            )
          }

          <button
            type="submit"
            className="rounded-md h-12 w-full mt-5 mb-2 border-2 border-trackex-theme bg-bg-secondary dark:bg-secondary text-neutral-950 font-medium text-[20px] hover:cursor-pointer hover:brightness-98 disabled:cursor-not-allowed disabled:bg-bg-secondary disabled:text-text-muted disabled:border-none"
            disabled={loading}
          >
            { loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <div className="loginOption text-center text-text-secondary ">
          Already have an account?{" "}
          <Link to="/login" className="text-accent">
            Log in
          </Link>
          .
        </div>
      </div>
    </div>
  );
}

export default Register;
