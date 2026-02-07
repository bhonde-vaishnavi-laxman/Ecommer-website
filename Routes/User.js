const express = require("express");
const route = express.Router();
const url = require("url");
const exe = require("./../conn");
const { Console } = require("console");


route.get("/", async (req, res) => {
    var data = await exe(`SELECT * FROM company_details`);
    var slider = await exe(`SELECT * FROM slider`)
    var obj = { "about_company": data, "slider": slider, "is_login": verifyaccount(req) };
    res.render("user/index.ejs", obj);
});
route.get("/about", async (req, res) => {
    var data = await exe(`SELECT * FROM company_details`);
    var slider = await exe(`SELECT * FROM slider`)
    var obj = { "about_company": data, "slider": slider, "is_login": verifyaccount(req) };
    res.render("user/about.ejs", obj);
});

route.get("/shop", async (req, res) => {
    var url_data = url.parse(req.url, true).query;
    var cond = "";
    if (url_data.categary_id) {
        cond = `WHERE categary_id='${url_data.categary_id}'`
    }

    if (url_data.product_color) {
        cond = `WHERE product_color='${url_data.product_color}'`
    }
    if (url_data.product_company) {
        cond = `WHERE product_company='${url_data.product_company}'`
    }
    if (url_data.product_name) {
        cond = `WHERE product_name='${url_data.product_name}'`
    }
    console.log(cond)
    var data = await exe(`SELECT * FROM company_details`);
    var slider = await exe(`SELECT * FROM slider`);
    var categary = await exe(`SELECT * FROM categary1`);
    var company_Name = await exe('SELECT product_company FROM product GROUP BY product_company');
    var color = await exe(`SELECT product_color FROM product GROUP BY  product_color`);

    var sql = `SELECT *,
          (SELECT MIN(product_price)FROM product_prissing
          WHERE product.product_id=product_prissing.product_id
          AND product_price>0 )AS price ,


           (SELECT max(product_duplicate_price) FROM product_prissing
          WHERE product.product_id=product_prissing.product_id
          AND product_duplicate_price>0) AS product_duplicate_price FROM product  `+ cond;
    var product_info = await exe(sql);
    //   console.log(product_info);





    var obj = {
        "about_company": data,
        "slider": slider,
        "categary": categary,
        "company_Name": company_Name,
        "color": color,
        "product_info": product_info,
        "is_login": verifyaccount(req)
    };
    res.render("user/shop.ejs", obj);
});


route.get("/blog", async (req, res) => {
    var data = await exe(`SELECT * FROM company_details`);
    var slider = await exe(`SELECT * FROM slider`)
    var obj = { "about_company": data, "slider": slider, "is_login": verifyaccount(req) };
    res.render("user/blog.ejs", obj);
});

route.get("/contact", async (req, res) => {
    var data = await exe(`SELECT * FROM company_details`);
    var slider = await exe(`SELECT * FROM slider`);
    var obj = { "about_company": data, "slider": slider, "is_login": verifyaccount(req) };
    res.render("user/contact.ejs", obj)
    // res.send(sql)
});
route.post("/contact_del", async (req, res) => {

    var d = req.body;
    var sql = `INSERT INTO contact(name,email,mes)VALUES('${d.name}','${d.email}','${d.mes}')`;
    var data = await exe(sql);
    res.redirect("/shop");
});

route.get("/view_product/:id", async (req, res) => {
    var id = req.params.id;
    var product = await exe(`SELECT *FROM product WHERE product_id='${id}'`);
    var price = await exe(`SELECT *FROM product_prissing WHERE product_id='${id}'`);

    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "product": product, "price": price, "is_login": verifyaccount(req) };

    res.render("User/view_product.ejs", obj)
})


route.get("/login", async (req, res) => {
    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req) };

    res.render("User/login.ejs", obj);
});

route.post("/do_login", async (req, res) => {
    var d = req.body;
    var sql = `SELECT * FROM user WHERE moblienumber='${d.moblienumber}' AND password='${d.password}'`;

    var data = await exe(sql);

    if (data.length > 0) {
        req.session.login_id = data[0].login_id;

        //   console.log("login_id",req.session.login_id)
        res.redirect('/shop')
    }
    else {
        res.send("Invalid password")
    }
    //  res.send(data[0]);
});

function verifyaccount(req, res, next) {

    //req.session.login_id = 2;

    var login_id = req.session.login_id;

    if (login_id == undefined) {
        return false;
    } else {
        return true;
    }

}



route.get("/create_account", async (req, res) => {
    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req) };

    res.render("User/create_account.ejs", obj);
});


route.post("/create_aaccout", async (req, res) => {
    var d = req.body;
    var sql = `INSERT INTO user (UserName,email,moblienumber,password)
     VALUES('${d.UserName}','${d.email}','${d.moblienumber}','${d.password}')`;
    var data = await exe(sql);
    res.redirect("/login");
});

route.get("/logout", (req, res) => {

    req.session.login_id = undefined;
    res.redirect("/");
});



route.get("/add_to_cart/:product_id/:id", async (req, res) => {
    var product_id = req.params.product_id;
    var id = req.params.id;
    // var login_id = req.session.login_id;

    var sql = `INSERT INTO cart(product_id,id,qty)
    VALUES('${product_id}','${id}',1)`;

    var data = await exe(sql);
    // res.send(sql);
    // panding
    if (req.session.login_id) {
        res.redirect("/shop")

    } else {
        res.redirect("/login")
    }
});





route.get("/cart", async (req, res) => {
    var sql = `SELECT *
FROM product, product_prissing ,cart
WHERE product.product_id = product_prissing.product_id
  AND product_prissing.id = cart.id
  AND product.product_id = cart.product_id
  AND cart.login_id = '${req.session.login_id}'`;

    // var sql=`SELECT * FROM cart WHERE login_id='${req.session.login_id}'`;
    var cart = await exe(sql);
    // res.send(cart);

    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req), "cart": cart };
    res.render("User/cart.ejs", obj)

});

route.get("/qtyincrease/:cart_id", async (req, res) => {
    var cart_id = req.params.cart_id;
    var sql = `UPDATE cart SET qty= qty+1 WHERE cart_id='${cart_id}'`;
    var data = await exe(sql)
    res.redirect("/cart")
})

route.get("/decrease/:cart_id", async (req, res) => {
    var cart_id = req.params.cart_id;
    var sql = `UPDATE cart SET qty= qty-1 WHERE cart_id='${cart_id}'`;
    var data = await exe(sql)
    res.redirect("/cart")
});

route.get("/cart_remove/:cart_id", async (req, res) => {
    var cart_id = req.params.cart_id
    var sql = `DELETE FROM cart WHERE cart_id='${cart_id}'`;
    var data = await exe(sql)
    res.redirect("/cart");
});
route.get("/checkout", async (req, res) => {
    var sql = `SELECT *
FROM product, product_prissing ,cart
WHERE product.product_id = product_prissing.product_id
  AND product_prissing.id = cart.id
  AND product.product_id = cart.product_id
  AND cart.login_id = '${req.session.login_id}'`;

    var cart = await exe(sql);

    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req), "cart": cart };
    if (cart.length == 0) {
        res.redirect("/shop");
    } else {
        res.render("User/checkout.ejs", obj);

    }
});

route.post("/order", async (req, res) => {
    var d = req.body;

    //order amount
    var sql = `SELECT *
FROM product, product_prissing ,cart
WHERE product.product_id = product_prissing.product_id
  AND product_prissing.id = cart.id
  AND product.product_id = cart.product_id
  AND cart.login_id ='${req.session.login_id}'`;

    var cart = await exe(sql);
    var sum = 0;
    for (var i = 0; i < cart.length; i++) {
        sum += cart[i].product_price * cart[i].qty;
    }
    //order date

    var today = new Date().toISOString().slice(0, 10);

    //order info 
    var sql1 = `INSERT INTO order_tbl(customer_name,customer_mobile,state,district,city,area,landmark,
    pincode,payment_type,order_date,order_amount,payment_status,order_status) VALUES
    ('${d.customer_name}',
    '${d.customer_mobile}',
    '${d.state}',
    '${d.district}',
    '${d.city}',
    '${d.area}',
    '${d.landmark}',
    '${d.pincode}',
    '${d.payment_type}',
    '${today}',
    '${sum}',  
    'Pending',
    'Pending' )`;

    var data1 = await exe(sql1);

    //order_id insertId cahct

    var order_id = data1.insertId;

    //all ids add to cart mulitipla data is get


    for (var i = 0; i < cart.length; i++) {
        var sql2 = `INSERT INTO order_det(order_id,product_id,customer_id,id,product_name,product_price,product_color,
        product_size,image1,product_company,product_qty,product_total)
        VALUES(
        '${order_id}',
        '${cart[i].product_id}',
        '${req.session.login_id}',
        '${cart[i].id}',
        '${cart[i].product_name}',
        '${cart[i].product_price}',
        '${cart[i].product_color}',
        '${cart[i].product_size}',
        '${cart[i].image1}',
        '${cart[i].product_company}',
        '${cart[i].qty}',
        '${cart[i].qty * cart[i].product_price}' )`;

        var data2 = await exe(sql2);

    }

    var sql3 = `DELETE FROM cart WHERE login_id='${req.session.login_id}'`;
    var data3 = await exe(sql3)


    if (d.payment_type == "online") {
        res.redirect("/payment/" + order_id)
    } else {
        res.redirect("/order_info/" + order_id)

    }

    // res.send(data3);
});

route.get("/order_info/:order_id", async (req, res) => {
    var order_id = req.params.order_id;
    var sql = `SELECT *FROM order_tbl WHERE order_id='${order_id}'`;
    var order_data = await exe(sql)

    var sql1 = `SELECT *FROM order_det WHERE order_id='${order_id}'`;
    var order_det = await exe(sql1)
    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req), "order_data": order_data, "order_det": order_det };
    console.log(order_det)
    res.render("User/order_info.ejs", obj);
})


route.get("/payment/:order_id", async (req, res) => {
    var order_id = req.params.order_id;
    var pay = await exe(`SELECT *FROM order_tbl WHERE order_id='${order_id}'`);
    console.log(pay);
    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req), "pay": pay };
    res.render("User/payment.ejs", obj)
})

route.post("/check_payment/:order_id", async (req, res) => {
    var order_id = req.params.order_id;
    var sql = `UPDATE order_tbl transaction_id='${req.body.razorpay_payment_id}' WHERE order_id='${order_id}'`;
    var data = await exe(sql);

    res.redirect("/order_info/" + order_id);
})

route.get("/profile", async (req, res) => {
    var login_id=req.params.login_id;
var sql=`SELECT *FROM user WHERE login_id='2'`;
var proflie= await exe(sql);
// res.send(proflie);
     var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data, "is_login": verifyaccount(req),"proflie":proflie };
    res.render("User/profile.ejs",obj);
});

route.get("/edit_profile",async(req,res)=>{
    var login_id=req.params.login_id;
    var sql=`SELECT *FROM user WHERE login_id='2' `;
    var edit= await exe(sql);
     var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data,  "is_login": verifyaccount(req) ,"edit":edit };
    res.render("User/edit_profile.ejs",obj);
})

route.post("/update_profilet",async(req,res)=>{
    var d=req.body;
    var sql=`UPDATE user 
    SET
    UserName='${d.UserName}',
    email='${d.email}',
    moblienumber='${d.moblienumber}'
    WHERE
    login_id='${d.login_id}'`;
    var data= await exe(sql);
    res.redirect("/profile");
});

route.get("/login_up",async(req,res)=>{
    var login_id=req.params.login_id;
    var sql=`SELECT *FROM user WHERE login_id='2' `;
    var login1= await exe(sql);
    var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data,  "is_login": verifyaccount(req),"login1":login1};
    res.render("User/login_up.ejs",obj);
})

route.post("/update_login",async(req,res)=>{
    var d=req.body;
    var sql=`UPDATE user 
    SET
    password='${d.password}'
    WHERE
    login_id='1'`;
    var data= await exe(sql);
    res.redirect("/profile");
})

route.get("/order_dets",async(req,res)=>{
    var customer_id= req.params.customer_id;
    var sql=`SELECT *FROM order_det WHERE customer_id='1'`;
    var orderdet= await exe(sql);
    // res.send(orderdet)
      var data = await exe(`SELECT * FROM company_details`);
    var obj = { "about_company": data,  "is_login": verifyaccount(req),"orderdet":orderdet};
    res.render("User/user_order_det.ejs",obj)
})















module.exports = route;







































// order_id INT PRIMARY KEY AUTO_INCREMENT,
// customer_name VARCHAR(100),
// customer_mobile VARCHAR(15) ,
// state VARCHAR(50),
// district VARCHAR(50),
// city VARCHAR(50),
// area VARCHAR(50),
// landmark VARCHAR(100),
// pincode VARCHAR(10),
// payment_type VARCHAR(10),
// order_date DATE,
// order_amount VARCHAR(100),
// payment_status VARCHAR(100),
// transaction_id VARCHAR(100),
// order_status VARCHAR(100),
// dispatched_date VARCHAR(100),
// delivered_date VARCHAR(100),
// cancelled_date VARCHAR(100),
// rejected_date VARCHAR(100),
// return_date VARCHAR(100)



// // CREATE TABLE order_det(
//     order_det_id INT PRIMARY KEY AUTO_INCREMENT,
//     order_id  INT,
//     product_id  INT,
//     customer_id INT,
//     id INT,
//     product_name VARCHAR(100),
//     product_price INT,
//     product_color VARCHAR(100),
//     product_size VARCHAR(100),
//     image1 Text,
//     product_company VARCHAR(100),
//     product_qty INT,
//     product_total INT )

