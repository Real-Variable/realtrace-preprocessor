import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

export const encrypt = async (value: string): Promise<string> => {
  return bcrypt.hash(value, SALT_ROUNDS);
};
