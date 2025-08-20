const express=require("express");

const app=express();

const cookieParser=require("cookie-parser");
const path=require("path");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const db =require("./config/mongoose-connection");
const indexRouter = require('./routes/index');
const ownersRouter = require('./routes/ownersRouter');
const usersRouter = require('./routes/usersRouter');
const productsRouter = require('./routes/productsRouter');




app.use(cookieParser());
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname,"public")));
app.set("view engine","ejs");
 


app.use("/", indexRouter);
app.use("/owners", ownersRouter);
app.use("/users",  usersRouter);
app.use("/products", productsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, function(){
    console.log(`Server running on http://localhost:${PORT} (env: ${process.env.NODE_ENV || 'development'})`);
});
