(()=>{
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const line=document.body.appendChild(Object.assign(document.createElement("i"),{className:"lx-line"}));
let wait=false;
const move=()=>{wait=false;const max=document.documentElement.scrollHeight-innerHeight;
if(!calm)document.querySelectorAll(".lhero,.cx-hero").forEach(s=>{const r=s.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)s.style.setProperty("--p",(-r.top*.08).toFixed(1)+"px")})};
addEventListener("scroll",()=>{if(!wait){wait=true;requestAnimationFrame(move)}},{passive:true});move();
document.addEventListener("pointermove",e=>{const c=e.target.closest?.(".maison,.lhero,.piece,.card,.lh-service");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--x",e.clientX-r.left+"px");c.style.setProperty("--y",e.clientY-r.top+"px")},{passive:true});
})();
