const expess = require("express");
const router = expess.Router();
const { addAddress } = require("../controller/usercontroller");
const authMiddleware = require("../middleware/authmiddleware"); 
router.post("/add-address", authMiddleware, addAddress);

module.exports = router;