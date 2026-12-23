import {useState,useEffect,useRef} from "react";
import useAuth from "../context/useAuth";
import "../css/RegisterForm.css";
import FormField from "../components/FormField";
import PasswordInput from "../components/PasswordInput";
function Register({goToLogin}){
  const { register } = useAuth();

  // Form fields కోసం state
  const [formData, setFormData] = useState({
    fullName: "",
    userName: "",
    role: "",
    email: "",
    mobileNumber: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  // useRef - page load అయినప్పుడు, మొదటి input box మీద automatic గా cursor పెట్టడానికి
  const nameInputRef = useRef(null);
  // Component మొదటిసారి render అయినప్పుడు, cursor ని Full Name box లో పెట్టడం
useEffect(()=>{
    nameInputRef.current.focus();
},[]);
const handleChange=(e)=>{
setFormData({ ...formData, [e.target.name]: e.target.value });
};
const handleSubmit= async (e)=>{
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try{
        const result=await register(formData);
        if(result.success)
        {
          setIsError(false);
          setMessage(result.message);
          setTimeout(() => goToLogin(), 1500);
        }else{
          setIsError(true);
          setMessage(result.message || "Registration failed!");
        }
    }
    catch(error)
    {
      console.error("Registration Error:", error.response || error);
      setIsError(true);
      setMessage(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Registration Failed! Try Again",
      );
    }
   finally{
    setLoading(false);
   }
};
return (
    <div className="rf-card">
      <div className="rf-header">Create an Account</div>
      <form className="rf-body" onSubmit={handleSubmit} noValidate>
        <div className="rf-grid">
          <FormField prefix="rf" label="Full Name" required>
            <input
              ref={nameInputRef}
              className="rf-input"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
            />
          </FormField>
          <FormField prefix="rf" label="User Name" required>
            <input
              className="rf-input"
              name="userName"
              value={formData.userName}
              onChange={handleChange}
            />
          </FormField>
          <FormField prefix="rf" label="Role" required>
            <input
              className="rf-input"
              name="role"
              value={formData.role}
              onChange={handleChange}
            />
          </FormField>
          <FormField prefix="rf" label="Email Address" optional>
            <input
              className="rf-input"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
          </FormField>
          <FormField prefix="rf" label="Mobile Number" required>
            <input
              className="rf-input"
              name="mobileNumber"
              inputMode="numeric"
              maxLength={10}
              value={formData.mobileNumber}
              onChange={handleChange}
            />
          </FormField>
          <FormField prefix="rf" label="Password" required>
            <PasswordInput
              prefix="rf"
              name="password"
              value={formData.password}
              onChange={handleChange}
            />
          </FormField>
        </div>
        <div className="rf-actions">
          <button type="submit" className="rf-btn" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
          {message && <div className={`rf-message ${isError ? "error" : "success"}`}>{message}</div>}
          <div className="rf-login">
            Already have an account? <span onClick={goToLogin}>Login</span>
          </div>
        </div>

      </form>

    </div>



  );

}
export default Register;