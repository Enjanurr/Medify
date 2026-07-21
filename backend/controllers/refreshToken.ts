import jwt from "jsonwebtoken";
import { Request, Response } from "express";
import { User } from "../database/database";

interface RefreshPayload {
  _id: string;
  email: string; // ✅ added — matches login payload
}

export const refreshToken = async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    // 1. Verify the incoming refresh token
    const decoded = jwt.verify(
      token,
      process.env.REFRESH_TOKEN_SECRET!
    ) as RefreshPayload;

    // 2. Check user still exists in DB
    const user = await User.findById(decoded._id);

    if (!user) {
      res.clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
      return res.status(401).json({ message: "User not found" });
    }

    const payload = { _id: user._id, email: user.email };

    // 3. Issue new access token
    const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: "15m",
    });

    // 4. ✅ Rotate: issue new refresh token too
    const newRefreshToken = jwt.sign(
      payload,
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: "7d" }
    );

    // 5. Overwrite cookie with the new refresh token
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

        res.cookie("accessToken", newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000,
        });

        return res.status(200).json({ message: "Token refreshed" });

  } catch (error) {
    // Refresh token is expired or tampered → force logout
    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "lax",                                    // ✅ consistent with login
      secure: process.env.NODE_ENV === "production",
    });

    return res.status(401).json({ message: "Session expired, please log in again" });
  }
};