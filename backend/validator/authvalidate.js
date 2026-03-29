const { z } = require("zod");

const signupSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password min 6 chars"),
  role: z.enum(["user", "vendor"]), // frontend se decide hoga
});
loginSchema = z.object({  
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password min 6 chars"),
});

module.exports = { signupSchema , loginSchema};
