// controllers/auth.controller.js
const bcrypt = require("bcryptjs");
const sanitize = require("mongo-sanitize");
const AuthUser = require("../model/Authmodel");
const { signupSchema ,loginSchema } = require("../validator/authvalidate");
const { generateAccessToken, generateRefreshToken } = require("../utils/generatetoken");
const crypto = require("crypto");
const sessionModel = require("../model/session");
const jwt = require("jsonwebtoken");
const sendmail = require("../service/sendmail");
const otpModel = require("../model/otpschema");

const setCookies = (res, refreshToken) => {
  

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

signup = async (req, res) => {
  try {
    const data = (signupSchema.parse(sanitize(req.body)));
    if(!data) return res.status(400).json({ message: "Invalid data" });

    const exists = await AuthUser.findOne({ email: data.email });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const hash = await bcrypt.hash(data.password, 10);

    const user = await AuthUser.create({
      name: data.name,
      email: data.email,
      passwordHash: hash,
      role: data.role || "user",
      phone: data.phone
    });

    const payload = { userId: user._id, role: user.role };
  
    const refreshToken = generateRefreshToken(payload);
      const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

          const session = await sessionModel.create({
        user: user._id,
        refreshTokenHash,
        ip: req.ip,
        userAgent: req.headers[ "user-agent" ]
    })
    const accessToken = generateAccessToken(payload,session._id);

    
    setCookies(res, refreshToken);

    res.status(201).json({ message: "Signup success", user: { id: user._id, name: user.name, role: user.role} , accessToken });
  } catch (e) {
    res.status(400).json({ message: e.errors?.[0]?.message || "Invalid data" });
    console.log(e);
    
  }
};


 const login = async (req, res) => {  


    try {
        const data = loginSchema.parse(sanitize(req.body));
        const user = await AuthUser.findOne({ email: data.email });
        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }     
    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
        if (!isMatch) {

            return res.status(400).json({
                message: "Invalid email or password"
            })
        }


        const payload = { userId: user._id, role: user.role };
        const refreshToken = generateRefreshToken(payload);
        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
        const session = await sessionModel.create({
            user: user._id,
            refreshTokenHash,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        })
        const accessToken = generateAccessToken(payload,session._id);
        setCookies(res, refreshToken);

        res.status(200).json({
            message: "Login successful",
            user: { id: user._id, name: user.name, role: user.role },
            accessToken
        })
    }
    catch (e) {
        res.status(400).json({
            message: "Invalid data" 
        })
        console.log(e);
    }

  }

 refreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    console.log("Received refresh token:", refreshToken);

    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token not found"
        })
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET )

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked: false
    })

    if (!session) {
        return res.status(401).json({
            message: "Invalid refresh token"
        })
    }


    const payload = { userId: decoded.userId, role: decoded.role };
    const accessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

   

    const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

    session.refreshTokenHash = newRefreshTokenHash;
    await session.save();

    setCookies(res, newRefreshToken);

    res.status(200).json({
        message: "Access token refreshed successfully",
        accessToken
    })
}
 logout = async (req, res) => {

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(400).json({
            message: "Refresh token not found"
        })
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked: false
    })

    if (!session) {
        return res.status(400).json({
            message: "Invalid refresh token"
        })
    }

    session.revoked = true;
    await session.save();

    res.clearCookie("refreshToken")

    res.status(200).json({
        message: "Logged out successfully"
    })

}


const forgotpassword = async (req, res) => {            
    // Implement forgot password logic here 
    try{
        const { email } = req.body; 
        const user = await AuthUser.findOne({   
            email
        });
        if (!user) {    
            return res.status(400).json({       
                message: "User with this email does not exist"      
            });     
        }

            const otp = Math.floor(100000 + Math.random() * 900000);
            const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");
           const newotp= new otpModel({ email, otpHash }); 
           await newotp.save();
         const message = `Your OTP for password reset is ${otp}. It will expire in 5 minutes.`;
        await sendmail(email, "Password Reset OTP", message);
        res.status(200).json({ message: "OTP sent to email" });
    


    }
    catch(e){
        res.status(400).json({ message: "Invalid data" });
        console.log(e);
    }
}

const verifyotp = async (req, res) => {
    try{
        const { email, otp } = req.body;
        const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");
        const otpRecord = await otpModel.findOne({ email, otpHash });

        if (!otpRecord || otpRecord.createdAt < new Date(Date.now() - 5 * 60 * 1000)) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // OTP is valid, proceed with password reset logic
        // ...
        res.status(200).json({ message: "OTP verified successfully" });

    }
    catch(e){
        res.status(400).json({ message: "Invalid data" });
        console.log(e);
    }

}

const resetpassword = async (req, res) => {
    try{
        const { email, newPassword, otp } = req.body;
            const otpHash = crypto.createHash("sha256").update(otp.toString()).digest("hex");   
        const otpRecord = await otpModel.findOne({ email, otpHash });

        if (!otpRecord || otpRecord.createdAt < new Date(Date.now() - 5 * 60 * 1000)) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const user = await AuthUser.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User with this email does not exist" });
        }   
        const hash = await bcrypt.hash(newPassword, 10);
        user.passwordHash = hash;
        await user.save();
        await otpModel.deleteMany({ email });
        res.status(200).json({ message: "Password reset successfully" });


    }
    catch(e){       
        res.status(400).json({ message: "Invalid data" });
        console.log(e);
    }
}
module.exports = { signup, login, logout, refreshToken, forgotpassword, verifyotp, resetpassword };