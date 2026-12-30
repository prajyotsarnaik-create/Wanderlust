const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapasync = require("../utils/wrapasync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const Controller = require("../controller/user.js");

router.get("/signup",Controller.signUp);

router.post("/signup",wrapasync(Controller.signUpPost));

// LOGIN

router.get("/login",Controller.Login)

router.post("/login",saveRedirectUrl,passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),wrapasync(Controller.postLogin));

router.get("/logout",(req,res)=>{
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","you are logged out!");
        res.redirect("/listing");
    })
})

module.exports = router;