const express=require("express");
const route=express.Router();
const exe=require("./../conn")

route.get("/",async(req,res)=>{

    const order_studes = {
    delivered: 5,
    pending: 3,
    cancelled: 2
  };
var categary=` SELECT COUNT(*) AS categary_id FROM categary1`;

var product_prissing=` SELECT COUNT(*) AS id FROM product_prissing`;
var order=`SELECT COUNT(*) AS order_id FROM order_tbl`;

var order_studes1=`SELECT 
  SUM(CASE WHEN order_status='Delivered' THEN 1 ELSE 0 END) AS delivered,
  SUM(CASE WHEN order_status='Pending' THEN 1 ELSE 0 END) AS pending,
  SUM(CASE WHEN order_status='Cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM order_tbl;
`;



var order_studes1= await exe(order_studes1);
var order1= await exe(order);
var data= await exe(categary);
var product=await exe(product_prissing);
var obj={"categary":data,"product_info":product,"order":order1,"order_studes1":order_studes1};
console.log(order_studes);
// res.send(obj)

    res.render("admin/index.ejs",obj);
});



route.get("/about_company",async(req,res)=>{
    var data= await exe(`SELECT * FROM  company_details`);
    var obj={"about_company":data};
    res.render("admin/about_company.ejs",obj);
});

route.post("/about_company",async(req,res)=>{
    var d=req.body;
    var sql=`UPDATE company_details SET 
    company_name='${d.company_name}',
    company_moblie='${d.company_moblie}',
    company_email='${d.company_email}',
    company_address='${d.company_address}',
    company_whatapp='${d.company_whatapp}',
    Youtube_link='${d.Youtube_link}',
    Instagram_link='${d.Instagram_link}',
    facebook_link='${d.facebook_link}'`;
    var data=await exe(sql);

    res.redirect("/admin/about_company");
});

route.get("/Slider",async(req,res)=>{
    var slider= await exe(`SELECT * FROM slider `);
    var obj={"slider":slider}
    res.render("admin/Slider.ejs",obj);
});

route.post("/slider",async(req,res)=>{
    var Filename= Date.now()+req.files.slider_image.name;
    req.files.slider_image.mv("public/"+Filename);

var d=req.body;
    var sql=`INSERT INTO slider(slider_title,slider_details,button,button_text,slider_image)
    VALUES('${d.slider_title}','${d.slider_details}','${d.button}','${d.button_text}','${Filename}')`;
    var data= await exe(sql);
    res.redirect("/admin/Slider");

   });

   route.get("/delete/:id",async(req,res)=>{
    var id=req.params.id;
    var sql=`DELETE FROM  slider WHERE id='${id}'`;
     var data=await exe(sql);
     res.redirect("/admin/Slider");
   });


   route.get("/edit_slider/:id",async function(req,res){
     var id = req.params.id;
     var data = await exe(`SELECT * FROM slider WHERE id ='${id}'`);
     var obj= {"slider_info":data};
     res.render("admin/edit_slider.ejs",obj);
});

route.post("/updateslider",async(req,res)=>{
    var d=req.body;
    if(req.files){
         var Filename= Date.now()+req.files.slider_image.name;
    req.files.slider_image.mv("public/"+Filename);
    var sql=`UPDATE slider SET slider_image='${Filename}' WHERE id='${d.id}'`;
    var data=await exe(sql);
    
    }
    var sql=`UPDATE slider SET
    slider_title='${d.slider_title}',
    slider_details='${d.slider_details}',
    button='${d.button}',
    button_text='${d.button_text}'
    WHERE id='${d.id}'`;
    var data=await exe(sql);
    res.redirect("/admin/slider");
})

route.get("/categary",async(req,res)=>{
   var data=await exe(`SELECT * FROM  categary1`);
   var obj={"categary":data};
    res.render("admin/categary.ejs",obj)
});
route.post("/categary",async(req,res)=>{
    var d=req.body;
    var sql=`INSERT INTO categary1(categary_name)VALUES('${d.categary_name}')`;
    var data=await exe(sql);
    res.redirect("/admin/categary");
});

route.get("/delete_cat/:id",async(req,res)=>{
    var id=req.params.id;
var sql=`DELETE FROM  categary1 WHERE categary_id='${id}'`;
    var data=await exe(sql);
    res.redirect("/admin/categary");

});

route.get("/edit/:id",async(req,res)=>{
    var id =req.params.id;
    var sql=`SELECT *FROM categary1 WHERE categary_id='${id}'`;
     var data=await exe(sql);
     var obj={"edit_cat":data};
     res.render("admin/edit_categary.ejs",obj)
});

route.post("/edit_categary",async(req,res)=>{
    var d=req.body;
    var sql=`UPDATE categary1 SET
    categary_name='${d.categary_name}'
    WHERE id='${d.id}'`;
    var data=await exe(sql);
    res.send(data);
});
route.get("/add_product",async(req,res)=>{

    var categary=await exe(`SELECT * FROM categary1 `);
    var obj={"categary":categary}
    res.render("admin/add_product.ejs",obj)
});


route.post("/save_product",async(req,res)=>{
    //part1
    if(req.files &&req.files.image1){
        var image1 =Date.now()+req.files.image1.name;
        req.files.image1.mv("public/upload/"+image1);

    }
    if(req.files &&req.files.image2){
        var image2 =Date.now()+req.files.image1.name;
        req.files.image2.mv("public/upload/"+image2);

    }if(req.files &&req.files.image3){
        var image3 =Date.now()+req.files.image3.name;
        req.files.image3.mv("public/upload/"+image3);

    }else{
       image3=''; 
    }
    
    if(req.files &&req.files.image4){
        var image4 =Date.now()+req.files.image4.name;
        req.files.image4.mv("public/upload/"+image4);

    }else{
       image4=''; 
    }
 var d=req.body;
 var sql=`INSERT INTO product(categary_id,
                            product_name,
                            product_company, 
                            product_color, 
                            product_lable ,
                            product_details ,
                            image1,
                            image2 ,
                             image3,
                             image4 )VALUES(?,?,?,?,?,?,?,?,?,?)`;
                             var data= await exe(sql,[d.categary_id,
                                                     d.product_name,
                                                     d.product_company,
                                                     d.product_color,
                                                     d.product_lable,
                                                     d.product_details,
                                                     image1,
                                                     image2,
                                                     image3,
                                                     image4]);

var product_id = data.insertId;
  for (let i = 0; i < d.product_size.length; i++) {
    var sql1 = `INSERT INTO product_prissing (product_id,product_size,product_price,product_duplicate_price) 
    VALUES ('${product_id}','${d.product_size[i]}','${d.product_price[i]}','${d.product_duplicate_price[i]}')`
    var data1 = await exe(sql1)
    // console.log(product_id);
  }
    res.redirect("/admin/add_product");
});



route.get("/product_list",async(req,res)=>{
var sql=`SELECT*,
(SELECT MIN(product_price) FROM product_prissing
 WHERE product.product_id=product_prissing.product_id)
 AS price ,
 (SELECT MAX(product_duplicate_price) FROM product_prissing
 WHERE product.product_id=product_prissing.product_id )
 AS product_duplicate_price  FROM  product`;
var data=await exe(sql);
 var obj={product_info:data};
    // res.send(data);
    res.render("admin/product_list.ejs",obj);
});

route.get("/delete_product/:id",async(req,res)=>{
    var id=req.params.id;

    var sql=`DELETE FROM product WHERE product_id='${id}'`;
    var data=await exe(sql);


    res.redirect("/admin/product_list");
});

route.get("/view_product/:id",async(req,res)=>{
    var id=req.params.id;
    var sql=`SELECT *FROM product WHERE product_id='${id}'`;
    var sql1=`SELECT * FROM product_prissing WHERE product_id='${id}'`;
    var product=await exe(sql);
    var product_price=await exe(sql1);
    var obj={"product_info":product,"product_price":product_price}
    // res.send(obj);
  
    res.render("admin/product_info.ejs",obj);
})


route.get("/order_list/:status",async(req,res)=>{
 var status=req.params.status;
 var sql=`SELECT * FROM order_tbl WHERE order_status ='${status}'`;
  var data= await exe(sql);
 var obj={"status":status,"orders":data}
   console.log(data)
//    res.send(data)
 res.render("admin/order_list.ejs",obj);
});

route.get("/order_info/:order_id",async(req,res)=>{
     var order_id=req.params.order_id;
    var sql=`SELECT *FROM order_tbl WHERE order_id='${order_id}'`;
    var order_data= await exe(sql)

    var sql1=`SELECT *FROM order_det WHERE order_id='${order_id}'`;
    var order_det=await exe(sql1)
   
    var obj = { "order_data":order_data,"order_det":order_det};
    res.render("admin/order_info.ejs",obj)
});

route.get("/transper_order/:order_id/:status",async(req,res)=>{
    var status=req.params.status;
        var order_id=req.params.order_id;
      var today=new Date().toISOString().slice(0,10);

    if(status=='cancelled')
    var sql=`UPDATE order_tbl SET order_status='${status}',cancelled_date='${today}' WHERE order_id='${order_id}' `;
     else if(status=='returned')
     var sql=`UPDATE order_tbl SET order_status='${status}',return_date='${today}' WHERE order_id='${order_id}' `;
    else if(status=='rejected')
     var sql=`UPDATE order_tbl SET order_status='${status}' ,rejected_date='${today}' WHERE order_id='${order_id}' `;
     else if(status=='delivered')
     var sql=`UPDATE order_tbl SET order_status='${status}' ,delivered_date='${today}' WHERE order_id='${order_id}' `;
      else if(status=='dispatced')
     var sql=`UPDATE order_tbl SET order_status='${status}',dispatched_date='${today}' WHERE order_id='${order_id}' `;

var data=await exe(sql);

    res.redirect("/admin/order_list/"+status);
});

route.get("/contact",async(req,res)=>{
    var contact_id= req.params.contact_id;
var sql=`SELECT * FROM contact`;
    var contact_data= await exe(sql);
    var obj={"contact_data":contact_data}
    res.render("admin/contact.ejs",obj);
})



   



















 
module.exports= route;
