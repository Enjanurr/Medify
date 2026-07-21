// controllers/userControllers.ts
import { Request, Response } from "express";
import { User } from "../database/database";

// ─── Get all patients (excluding current user) ──────────────────
export const getPatients = async (req: Request, res: Response) => {
  try {
    const currentUserId = (req as any).user._id;
    
    const patients = await User.find({ 
      role: "patient",
      _id: { $ne: currentUserId } // ✅ Exclude current user
    })
      .select("-password")
      .sort({ username: 1 })
      .lean();

    console.log(`📍 Found ${patients.length} patients (excluding current user)`);
    
    res.json({ 
      success: true,
      patients,
      count: patients.length 
    });
  } catch (error) {
    console.error("Get patients error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// ─── Get all doctors (excluding current user) ───────────────────
export const getDoctors = async (req: Request, res: Response) => {
  try {
    const currentUserId = (req as any).user._id;
    
    const doctors = await User.find({ 
      role: "doctor",
      _id: { $ne: currentUserId } // ✅ Exclude current user
    })
      .select("-password")
      .sort({ username: 1 })
      .lean();

    console.log(`📍 Found ${doctors.length} doctors (excluding current user)`);
    
    res.json({ 
      success: true,
      doctors,
      count: doctors.length 
    });
  } catch (error) {
    console.error("Get doctors error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// ─── Get all users (excluding current user) ─────────────────────
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const currentUserId = (req as any).user._id;
    const { role } = req.query;
    
    const query: any = {
      _id: { $ne: currentUserId } // ✅ Exclude current user
    };
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ role: 1, username: 1 })
      .lean();

    console.log(`📍 Found ${users.length} users (excluding current user)`);
    
    res.json({ 
      success: true,
      users,
      count: users.length 
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// ─── Get user by ID ────────────────────────────────────────────
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId || userId === "undefined") {
      return res.status(400).json({ 
        success: false,
        message: "Invalid user ID" 
      });
    }

    const user = await User.findById(userId)
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }

    res.json({ 
      success: true,
      user 
    });
  } catch (error) {
    console.error("Get user by ID error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// ─── Get current user ──────────────────────────────────────────
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: "Unauthorized" 
      });
    }

    const user = await User.findById(userId)
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }

    res.json({ 
      success: true,
      user 
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// ─── Update user ──────────────────────────────────────────────
export const updateUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;
    const { username, phoneNumber, profile } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { 
        username, 
        phoneNumber, 
        profile,
        updatedAt: new Date()
      },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }

    res.json({ 
      success: true,
      message: "User updated successfully",
      user 
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};