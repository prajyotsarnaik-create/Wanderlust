const User = require("../models/user.js");
const wrapasync = require("../utils/wrapasync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

module.exports.signUp = (req,res)=>{
    res.render("users/signup.ejs")
};

module.exports.signUpPost = async(req,res)=>{
    try{
        let{email,username,password} = req.body;
        const newUser =  new User({
        email:email,
        username:username,
        });
        let registerUser = await User.register(newUser,password);
        console.log(registerUser);
            req.login(registerUser,(err)=>{
                if(err){
                next(err);
                }
                req.flash("success","a Login done");
                res.redirect("/listing");
            });
    }
    catch(err){
        req.flash("error",err.message);
        res.redirect("/signup");
    }
};

module.exports.Login = (req,res)=>{
    res.render("users/login.ejs")
};


module.exports.postLogin = async(req,res)=>{
    req.flash("success","you are successfully login");
    res.redirect(res.locals.redirectUrl || "listing" );
};

