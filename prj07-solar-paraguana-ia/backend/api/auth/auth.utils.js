export const tokenPayload = (user) => ({
  id: String(user._id),
  role: user.role,
  email: user.email,
});
