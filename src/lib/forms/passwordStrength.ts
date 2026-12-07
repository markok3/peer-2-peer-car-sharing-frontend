export type PasswordStrength = {
  /** 0 (nothing typed) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  hint: string;
};

/**
 * A rough, local guess at how strong a new password is, only to guide the person while they type. Length counts most;
 * mixing kinds of characters helps a little. The real rules are the password policy, checked by the backend.
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: "", hint: "Use at least 10 characters. A few unrelated words make a strong password." };
  }
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(password)).length;
  let score = password.length >= 16 ? 3 : password.length >= 12 ? 2 : password.length >= 10 ? 1 : 0;
  if (kinds >= 3 && score > 0) score += 1;
  if (/^(.)\1+$/.test(password)) score = 0;
  const capped = Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
  if (password.length < 10) {
    return { score: 1, label: "Too short", hint: `${10 - password.length} more characters to go.` };
  }
  return [
    { score: 1, label: "Weak", hint: "Make it longer, or add numbers and symbols." },
    { score: 2, label: "Fair", hint: "Longer is better: try a few unrelated words." },
    { score: 3, label: "Good", hint: "Good. A little longer makes it even harder to guess." },
    { score: 4, label: "Strong", hint: "Strong password." },
  ][capped - 1] as PasswordStrength;
}
