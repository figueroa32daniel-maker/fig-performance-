"use strict";
module.exports = function(req,res) {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="GET") {res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
  const token=process.env.POSTHOG_PROJECT_TOKEN;
  const host=process.env.POSTHOG_HOST;
  if(!token || host!=="https://us.i.posthog.com") return res.status(200).json({enabled:false});
  // This is the public browser ingestion token, never a personal API key.
  return res.status(200).json({enabled:true,token,host});
};
