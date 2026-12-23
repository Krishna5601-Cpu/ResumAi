const { z } = require("zod");

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const interviewSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(20, "Job description is too short")
    .max(10000),
  selfDescription: z.string().trim().max(5000).optional().default(""),
});

// Returns a middleware that validates req.body and replaces it with the cleaned data
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: result.error.issues[0].message });
    }
    req.body = result.data;
    next();
  };
}

module.exports = { validate, registerSchema, loginSchema, interviewSchema };
