export type LetterInput = {
  name: string;
  email: string;
  message: string;
  company?: string;
};

export type LetterErrors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLetter(input: LetterInput): LetterErrors {
  const errors: LetterErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < 1) errors.name = "Please write your name.";
  else if (name.length > 80) errors.name = "Name must be 80 characters or fewer.";

  if (!email) errors.email = "Please write your email.";
  else if (!EMAIL.test(email) || email.length > 120) {
    errors.email = "Please write a valid email address.";
  }

  if (message.length < 10) {
    errors.message = "Please write a letter of at least 10 characters.";
  } else if (message.length > 4000) {
    errors.message = "The letter must be 4000 characters or fewer.";
  }

  return errors;
}

export function isHoneypotFilled(input: LetterInput) {
  return Boolean(input.company && input.company.trim());
}
