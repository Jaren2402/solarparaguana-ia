export const publicUser = (user) => {
  const value = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete value.passwordHash;
  return value;
};
