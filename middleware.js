const Listing = require("./models/listing.js");
const Review = require("./models/review.js");


const isloggedin = (req, res, next) => {
    console.log(req.user);

    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "User not logged in");
        return res.redirect("/login");
    }

    next();
};

const saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

const isOwner = async(req,res,next) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    
        if(!listing.owner._id.equals(res.locals.currentUser._id)){
            req.flash("error","you don't have permission");
            return res.redirect(`/listing/${id}`);
        }
        next();
}

const isReviewAuthor = async(req,res,next) =>{
    let {id,reviewId} = req.params;
    let review = await Review.findById(reviewId);
    
        if(!review.author.equals(res.locals.currentUser._id)){
            req.flash("error","you don't have permission");
            return res.redirect(`/listing/${id}`);
        }
        next();
}
// Export both middleware functions
module.exports = { isloggedin, saveRedirectUrl, isOwner,isReviewAuthor };
