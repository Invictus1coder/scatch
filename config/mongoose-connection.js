
 
 const mongoose=require("mongoose");
 const dbgr=require("debug")(`${process.env.NODE_ENV || 'development'}:mongoose`);
const config=require("config");

// Build connection URI: if MONGODB_URI already contains a path or query, use as-is; otherwise append /scatch
function buildMongoUri(base){
  if (typeof base !== 'string') return 'mongodb://127.0.0.1:27017/scatch';
  const parts = base.split('://');
  if (parts.length < 2) return `${base}/scatch`;
  const afterScheme = parts[1];
  // If there's a '/' in the authority section, we assume a path/query is present
  const hasPathOrQuery = afterScheme.includes('/') && afterScheme.indexOf('/') < afterScheme.length - 1;
  return hasPathOrQuery ? base : `${base}/scatch`;
}

const baseUri = config.get("MONGODB_URI");
const mongoUri = buildMongoUri(baseUri);

 mongoose
 .connect(mongoUri)
 .then(function(){
    dbgr("connected");

 })
.catch(function(err){
    console.log(err); 
})

module.exports=mongoose.connection;