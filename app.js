if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
// const Listing = require("./models/listing.js");
const methodoverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("./joi.js");
// const Review = require("./models/review.js");
// const wrapasync = require("./utils/wrapasync.js");
const session = require('express-session');
const flash = require("connect-flash");
const passport = require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");
const { MongoStore } = require("connect-mongo");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"public")));
app.use(methodoverride("_method"));
app.engine("ejs",ejsMate);

const dbUrl = process.env.ATLASDB_URL;

main().then(()=>{console.log("connection successful")})
.catch(err => console.log(err));

async function main() {
    await mongoose.connect(dbUrl);
}


const Store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 3600
});

const sessionOption = {
    store: Store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

app.use(session(sessionOption));

app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");

    //  console.log("Current User:", req.user);
    // console.log("Local User:", res.locals.currentUser);

    next();
});


// app.get("/testing",(req,res)=>{
//     let sampleListing = new Listing({
//         title:"my new villa",
//         description:"By the beach",
//         price:1200,
//         location:"Goa",
//         country:"India"
//     });

//     sampleListing.save();
// });

// app.get("/",(req,res)=>{
//     res.send("working");
// });

// Demo user for passport checking

// app.get("/demo",async(req,res)=>{
//     let fakeUser = new User({
//         email:"xyz@gmail.com",
//         username:"Xyz",
//     });
//     let registerUser = await User.register(fakeUser,"xyz123");
//     res.send(registerUser);
// });

//listing route asing Router object

app.use("/listing",listingRouter);

//review route using Router object

app.use("/listing/:id/reviews",reviewRouter);

// signup

app.use("/",userRouter);


// server side validation

// const validatelisting = (req, res, next) => {
//     let {error} = listingSchema.validate(req.body);
//     if(error){
//         throw new ExpressError(400,error);
//     }else{
//         next();
//     }
// };

// const validatereview = (req, res, next) => {
//     let {error} = reviewSchema.validate(req.body);
//     if(error){
//         throw new ExpressError(400,error);
//     }else{
//         next();
//     }
// };



app.all("/*splat",(req,res,next)=>{
    next(new ExpressError(404,"Invalid route and page not found"));
});

app.use((err,req,res,next)=>{
    let{status=500,message="something went wrong"} = err;
    // res.status(status).send(message);
    res.render("error.ejs",{message});
});


app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});