const jwt=require("jsonwebtoken")

function authMiddleware(req, res, next) {
    // Try Authorization header first (Bearer token)
    let token = req.headers.authorization?.split(" ")[1];
    
    // Also try custom token header
    if(!token) {
        token = req.headers.token;
    }
    
    // Also try from query params (for testing)
    if(!token) {
        token = req.query.token;
    }
    
    console.log("Headers:", req.headers);
    console.log("Token found:", token ? "Yes" : "No");
    
    if(!token){
        return res.status(401).json({
            message:"Unauthorized - no token provided"
        })
    }
    
    try {
        const decode=jwt.verify(token,"sugataSecretKey" )
        const userId=decode.userId;
        req.userId=userId;
        next();
    } catch(error) {
        console.log("JWT Error:", error.message);
        return res.status(401).json({
            message:"Unauthorized - invalid token"
        })
    }
}
module.exports={
    authMiddleware:authMiddleware
}