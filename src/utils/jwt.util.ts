import jwt from "jsonwebtoken";

export const generateToken = (userId: string, email: string, expiresIn?: string): string => {
  const secret = process.env.JWT_SECRET || "secret";
  const expires = expiresIn || process.env.JWT_EXPIRES_IN || "7d";
  
  return jwt.sign(
    { userId, email },
    secret,
    {
      expiresIn: expires,
    } as jwt.SignOptions
  );
};

export const verifyToken = (token: string): { userId: string; email: string } => {
  return jwt.verify(token, process.env.JWT_SECRET || "secret") as {
    userId: string;
    email: string;
  };
};
