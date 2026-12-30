themeStart();
startSplash();
/* بلا رمز دخول — يفتح مباشرة */
window.addEventListener('load',function(){ doLogin(true); });
window.addEventListener('beforeunload',function(e){
  if(Q.length||SENDING){ e.preventDefault(); e.returnValue=''; return ''; }
});
