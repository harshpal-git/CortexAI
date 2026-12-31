import User from "../models/User.js";
import { getFirebaseAdmin } from "../config/firebase.js";

export async function googleLogin(req, res) {
  try {
    const { idToken } = req.body ?? {};
    if (!idToken) return res.status(400).json({ message: "idToken is required" });

    const decoded = await getFirebaseAdmin().auth().verifyIdToken(idToken);
    const email = decoded.email?.toLowerCase();
    if (!email) return res.status(401).json({ message: "Google account did not provide an email" });

    const user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      { $set: { email, name: decoded.name || "", avatar: decoded.picture || "" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    req.session.userId = user._id.toString();
    res.json({ message: "Login successful", user: { id: user._id, email: user.email, name: user.name, avatar: user.avatar } });
  } catch (error) {
    console.error("Google login failed:", error.message);
    res.status(401).json({ message: "Google token verification failed" });
  }
}

export async function me(req, res) {
  if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });
  const user = await User.findById(req.session.userId).select("-__v");
  if (!user) return res.status(401).json({ message: "Session user not found" });
  res.json({ user: { id: user._id, email: user.email, name: user.name, avatar: user.avatar } });
}

export function logout(req, res) {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ message: "Could not log out" });
    res.clearCookie("cortex.sid");
    res.json({ message: "Logged out" });
  });
}
