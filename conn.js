const util=require("util");
const mysql=require("mysql2");
const conn=mysql.createConnection({
    host:"b6xi8m2mcz05yh6sivmq-mysql.services.clever-cloud.com",
    user:"ugfpbawxpei8sl1b",
    password:"OzoAE7s9nXAtbXB1wHAR",
    database:"b6xi8m2mcz05yh6sivmq"
});
const exe=util.promisify(conn.query).bind(conn);

module.exports=exe;