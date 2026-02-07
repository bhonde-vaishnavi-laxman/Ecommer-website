const express=require("express");
const bodyparser=require("body-parser");
const upload= require("express-fileupload");
const session=require("express-session")
const cookie=require("cookie-parser");
const url=require("url");
require("dotenv").config();

const user_router=require("./Routes/User");
const admin_router=require("./Routes/admin");

const app=express();

app.use(bodyparser.urlencoded({extended:true}));
app.use(upload());
app.use(cookie());

app.use(express.static("public/"))

app.use(session({
    resave:true,
    saveUninitialized:true,
    secret:"23456gbnnfbfg"
}));
app.use("/",user_router);
app.use("/admin",admin_router);








app.listen(process.env.PORT || 1000,(req,res)=>{
    console.log("run the server ")
})