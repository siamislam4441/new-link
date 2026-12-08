const express=require('express');
const app=express();
app.disable('x-powered-by');
app.get('/api/health',(req,res)=>res.json({ok:true,name:'1DM Web Pro API',note:'No arbitrary URL proxy is provided.'}));
app.listen(3000,()=>console.log('1DM Web Pro API listening on http://localhost:3000'));