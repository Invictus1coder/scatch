
const mongoose=require("mongoose");



const productSchema=mongoose.Schema({
 name:String,
 price:Number,
 category: {
    type: String,
    enum: ["sneakers", "apparel", "accessories", "other"],
    default: "other",
 },
 discount:{
    type:Number,
    default:0
 },

 bgcolor:String,
 panelcolor:String,
 textcolor:String,
 picture:String,
 description:String,
 reviews: {
    type: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
        username: String,
        rating: { type: Number, min: 1, max: 5 },
        comment: String,
        createdAt: { type: Date, default: Date.now }
      }
    ],
    default: []
 }




});


module.exports=mongoose.model("product",productSchema);