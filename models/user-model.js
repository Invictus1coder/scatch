
const mongoose=require("mongoose");

const userSchema=mongoose.Schema({
    fullname: String,
    password: String,
    isadmin: {
        type: Boolean,
        default: false,
    },
    cart:{
        type:Array,
        default:[],
    },

   

    orders:{
        type:Array,
        default:[],
    },
    contact:Number,
    picture:String,
    reviews: {
        type: [
            {
                productId: { type: mongoose.Schema.Types.ObjectId, ref: "product" },
                rating: { type: Number, min: 1, max: 5 },
                comment: String,
                createdAt: { type: Date, default: Date.now },
            },
        ],
        default: [],
    },





});


module.exports=mongoose.model("user",userSchema);