(function () {
  "use strict";
  var form = document.getElementById("review-opt-in");
  if (!form || !window.fetch || !window.FormData) return;
  var submit = form.querySelector("button"), feedback = document.getElementById("review-error");
  var fields = {name:form.elements.namedItem("name"), phone:form.elements.namedItem("phone"), choice:form.elements.namedItem("_reviewText")};
  function error(which) {
    var messages = {name:"Enter the first and last name you use with your coach.",phone:"Enter a 10-digit U.S. mobile number.",choice:"Check the box to opt in, or choose No thanks.",limit:"Please try again later or speak with your coach."};
    feedback.textContent = messages[which] || "We couldn’t confirm your choice. Please try again or ask your coach.";
    if (fields[which]) { fields[which].setAttribute("aria-invalid","true"); fields[which].focus(); }
    else feedback.focus();
  }
  form.addEventListener("input",function(e){e.target.removeAttribute("aria-invalid");feedback.textContent="";});
  function ready(){ submit.disabled=false; submit.textContent="Opt in to one text"; }
  form.addEventListener("submit",async function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    if (fields.name.value.trim().split(/\s+/).length < 2) return error("name");
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(fields.phone.value.replace(/\D/g,"").replace(/^1/,""))) return error("phone");
    if (!fields.choice.checked) return error("choice");
    submit.disabled=true; submit.textContent="Saving…"; feedback.textContent="";
    try {
      var result=await fetch(form.action,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(form))),cache:"no-store",redirect:"error"});
      if (result.status===429) return error("limit");
      var payload=await result.json();
      if (!result.ok || payload.ok!==true) return error(payload.error);
      form.reset();
      window.location.replace("/opt-in-saved");
    } catch (_) { error("failed"); }
    finally { ready(); }
  });
  window.addEventListener("pageshow",function(){ ready(); fields.choice.checked=false; });
})();
