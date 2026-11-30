const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export interface ValidationErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return 'Escriba su correo.';
  if (!EMAIL_REGEX.test(email.trim())) return 'El correo está incompleto.';
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'Escriba su contraseña.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña necesita ${MIN_PASSWORD_LENGTH} letras o números, o más.`;
  }
  return undefined;
}

export function validateName(name: string): string | undefined {
  if (!name.trim()) return 'Escriba su nombre.';
  if (name.trim().length < 2) return 'El nombre necesita 2 letras o más.';
  return undefined;
}

export function validateLoginForm(email: string, password: string): ValidationErrors {
  return {
    email: validateEmail(email),
    password: validatePassword(password),
  };
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  confirmPassword: string
): ValidationErrors {
  const errors: ValidationErrors = {
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
  };

  if (!confirmPassword) {
    errors.confirmPassword = 'Repita su contraseña.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no son iguales.';
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.values(errors).some((e) => e !== undefined);
}
