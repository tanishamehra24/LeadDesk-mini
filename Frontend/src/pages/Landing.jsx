import {useState} from "react";
import {submitLead} from "../../api";

const BUDGET_RANGES = ["<50k", "1L-2L", "5L-10L", "10L+"];
const initialForm = {name: "", email: "", budget_range: "", message: ""};

//client-side validation
function validate(form) {
  const errors = {};
  if (!form.name.trim() || form.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!BUDGET_RANGES.includes(form.budget_range)) {
    errors.budget_range = "Select a budget range";
  }
  if (!form.message.trim() || form.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters";
  }
  return errors;
}

const Landing = () => {
  const [form, setForm] = useState(initialForm); //intial values
  const [errors, setErrors] = useState({}); //to catch errors
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error

  function handleChange(e) {
    setForm({...form, [e.target.name]: e.target.value});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErrors = validate(form); //validate the form
    if (Object.keys(clientErrors).length > 0) {
      //if error object has errors, set errors and return them
      setErrors(clientErrors);
      return;
    }

    setStatus("submitting"); //on submit, changing the status to submitting
    try {
      await submitLead(form); //sending the post request with form data
      setStatus("success"); //after sending the data, changing the status to success
      setForm(initialForm); //reset the form
      setErrors({}); //reset the errors
    } catch (err) {
      if (err.body?.errors) {
        setErrors(err.body.errors); // server caught something client-side missed
      }
      setStatus("error");
    }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      {status === "success" ? (
        <div className="w-full max-w-md bg-white text-blue-950 p-6 text-center text-xl rounded-md shadow">
          <p>Thanks for submitting ! We'll be in touch.</p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white p-6 rounded-md shadow space-y-4"
        >
          <h1 className="text-2xl text-center font-semibold">
            Submit Your Lead
          </h1>

          <div>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Name"
              className="w-full border rounded px-3 py-2"
            />
            {errors.name && (
              <p className="text-red-600 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              className="w-full border rounded px-3 py-2"
            />
            {errors.email && (
              <p className="text-red-600 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <select
              name="budget_range"
              value={form.budget_range}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">Select budget</option>
              {BUDGET_RANGES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            {errors.budget_range && (
              <p className="text-red-600 text-sm mt-1">{errors.budget_range}</p>
            )}
          </div>

          <div>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Message"
              rows={4}
              className="w-full border rounded px-3 py-2"
            />
            {errors.message && (
              <p className="text-red-600 text-sm mt-1">{errors.message}</p>
            )}
          </div>

          {status === "error" && !errors.name && !errors.email && (
            <p className="text-red-600">Something went wrong, try again.</p>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full bg-slate-900 text-white py-2 rounded"
          >
            {status === "submitting" ? "Sending..." : "Send"}
          </button>
        </form>
      )}
    </div>
  );
};

export default Landing;
