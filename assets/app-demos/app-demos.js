import{a as r}from"./chunk-5QO6SJY2.js";var k=e=>new URL(e,document.baseURI).href;function H(e,s,t,n=e*.8){let a=typeof t=="boolean"?t:!!(t.paused??t.reduced),l=typeof t=="boolean"?void 0:t.onPauseChange,o=0,c=!1,p=a,m=a?n*1e3:0,f=performance.now(),i=v=>{if(c||p)return;m+=Math.max(0,v-f),f=v;let S=m/1e3;s(S%e,Math.floor(S/e)),o=requestAnimationFrame(i)},u=l?.(v=>{c||p===v||(p=v,p?(cancelAnimationFrame(o),o=0):(f=performance.now(),o=requestAnimationFrame(i)))});return p?s(n,0):o=requestAnimationFrame(i),()=>{c=!0,u?.(),cancelAnimationFrame(o)}}var h=(e,s)=>{e&&e.textContent!==s&&(e.textContent=s)},L=(e,s,t)=>{e&&e.getAttribute(s)!==String(t)&&e.setAttribute(s,String(t))},T=e=>`0:${String(Math.floor(e)).padStart(2,"0")}`,E=({mark:e=""}={})=>`
  <div class="in-hero">
    ${e}
    <small>${r("intro.demo.goToStop")}</small>
    <strong>Edlichstra\xDFe</strong>
    <div class="in-line"><span class="badge tram">3</span><span>\u2192 Hauptbahnhof</span></div>
    <div class="in-count"><b class="in-num">6</b><i class="in-unit">min</i></div>
    <div class="in-leavebar">${r("intro.demo.leaveIn")}</div>
  </div>`;function M(e,s){e.innerHTML=`
    <div class="in-race" data-phase="splash">
      <figure class="in-phone slow">
        <div class="in-screen">
          <div class="in-scr splash"><span class="in-logo"></span><span class="in-spin"></span><small>${r("intro.demo.loading")}</small></div>
          <div class="in-scr home">
            <span class="in-bar"></span>
            <span class="in-banner"><b>${r("intro.demo.offers")}</b><i></i></span>
            <span class="in-tiles"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            <span class="in-tabs"><i></i><i></i><i></i><i></i></span>
          </div>
          <div class="in-scr search">
            <span class="in-bar"></span>
            <small>${r("intro.demo.from")}</small><span class="in-field"><i class="a"></i></span>
            <small>${r("intro.demo.to")}</small><span class="in-field"><i class="b"></i></span>
            <span class="in-go">${r("intro.demo.search")}</span>
          </div>
          <div class="in-scr wait"><span class="in-spin"></span></div>
          <div class="in-scr list">
            <span class="in-bar"></span>
            <span class="in-row"><b>12:04</b><i></i><em>+3</em></span>
            <span class="in-row"><b>12:10</b><i></i></span>
            <span class="in-row"><b>12:14</b><i></i><em>+1</em></span>
            <span class="in-think">${r("intro.demo.think")}</span>
          </div>
        </div>
        <figcaption><span>${r("intro.demo.typical")}</span><b class="in-clock" data-clock="slow">0:00</b></figcaption>
      </figure>
      <figure class="in-phone fast">
        <div class="in-screen">
          <div class="in-scr skeleton"><i></i><i></i><i></i></div>
          <div class="in-scr app">
            <span class="in-apptop"><img src="${k("assets/img/icon.svg")}" alt="" width="14" height="14"><b>nextTram</b></span>
            ${E()}
            <span class="in-later"><span class="badge tram">7</span><i></i><b>11 min</b></span>
          </div>
        </div>
        <figcaption><span>nextTram</span><b class="in-clock" data-clock="fast">0:00</b></figcaption>
      </figure>
    </div>`;let t=e.firstElementChild,n=t.querySelector('[data-clock="slow"]'),a=t.querySelector('[data-clock="fast"]'),l=[[0,"splash"],[2.4,"home"],[4.2,"search"],[6.9,"wait"],[7.9,"list"]];return H(12.5,o=>{let c=l.filter(([p])=>o>=p).pop()?.[1]??"splash";L(t,"data-phase",c),t.classList.toggle("ready",o>=.75),t.classList.toggle("thinking",o>=8.8),t.classList.toggle("fading",o>=12),h(a,o>=.75?"0:01 \u2713":"0:00"),a?.classList.toggle("ok",o>=.75),h(n,T(Math.min(o,11.4)*1.6))},s,10)}var I=()=>`
  <svg class="in-map" viewBox="-13 -22 31 38" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="m-plate">
      <rect x="-8.7" y="-22.2" width="15.4" height="14.4" rx=".6"/><rect x="-8.7" y="-3.7" width="15.4" height="15.4" rx=".6"/>
      <rect x="-8.7" y="13.8" width="15.4" height="6" rx=".6"/><rect x="-23" y="-3.7" width="12.2" height="15.4" rx=".6"/>
      <rect x="-23" y="-22.2" width="12.2" height="14.4" rx=".6"/><rect x="13.3" y="-22.2" width="8" height="14.4" rx=".6"/>
    </g>
    <rect class="m-park" x="14" y="-3" width="8" height="14" rx=".6"/>
    <g class="m-roof">
      <path d="M-8-21.5H6v13H-8zM-5.4-18.9v7.8H3.4v-7.8z" fill-rule="evenodd"/>
      <path d="M-8-3H6v2.6H-8zM-8-.4h2.6v8.8H-8zM-8 8.4h5.7V11H-8zM.3 8.4H6V11H.3zM3.4 2H6v6.4H3.4z"/>
      <path d="M-8 14.5H6V17H-8zM-13-3h1.5v14H-13zM-13-21.5h1.5v13H-13zM14-21.5h4v13h-4z"/>
    </g>
    <path class="m-glow" d="M10-22V16"/>
    <path class="m-rail" d="M9.58-22V16M10.42-22V16"/>
    <rect class="m-platform" x="7.2" y="-18" width="1.5" height="6" rx=".3"/>
    <path class="m-street" d="M-1 5V12.75H7.4V-15"/>
    <text class="m-door" x="-1" y="9.4">${r("intro.demo.frontDoor")}</text><text class="m-door" x="4.6" y="0.1">${r("intro.demo.backExit")}</text>
    <path class="m-short" d="M-1 5 2.6 .95 7.4 .75V-15"/>
    <circle class="m-homering" cx="-1" cy="5" r="1.5"/><circle class="m-home" cx="-1" cy="5" r=".6"/>
    <circle class="m-node" cx="10" cy="-15" r=".62"/><circle class="m-nodein" cx="10" cy="-15" r=".36"/>
    <circle class="m-sign" cx="6" cy="-17.6" r="1.05"/><text class="m-h" x="6" y="-17">H</text>
  </svg>`;function C(e){let s=e==="shortcut"?`<div class="in-hud">
           <div class="in-walkset"><span>${r("intro.demo.yourWalk")}</span>
             <span class="in-stepper"><i data-minus>\u2212</i><b data-walk>5 min</b><i>+</i></span>
           </div>
           <div class="in-pill" data-leave>${r("intro.demo.leaveInPill",{n:2})}</div>
         </div>`:`<div class="in-hud run">
           <div class="in-dep"><span class="badge tram">3</span><span class="in-dir">\u2192 Hauptbahnhof</span><b data-dep>2 min</b></div>
           <div class="in-pill now" data-run>${r("intro.demo.runNow")}</div>
         </div>`;return(t,n)=>{t.innerHTML=`<div class="in-3d" data-mode="${e}">${I()}</div>${s}`;let a=t.querySelector(".in-3d"),l=i=>t.querySelector(i),o=!1,c=5,p=i=>{if(!o)if(i.mode==="shortcut"){if(h(l("[data-walk]"),`${i.walkMin} min`),l("[data-leave] b").textContent=String(i.leaveMin),i.walkMin!==c){let d=l("[data-minus]");d.classList.remove("tap"),d.offsetWidth,i.walkMin<c&&d.classList.add("tap"),c=i.walkMin}l(".in-hud").classList.toggle("saved",i.phase==="saved")}else{let d=i.phase==="caught";h(l("[data-dep]"),d?r("intro.demo.onBoard"):i.depMin>0?`${i.depMin} min`:r("intro.demo.now"));let u=l("[data-run]");u.classList.contains("ok")!==d&&(u.classList.toggle("ok",d),u.classList.toggle("now",!d),u.innerHTML=d?r("intro.demo.made"):r("intro.demo.runNow"))}};e==="shortcut"&&p({mode:e,walkMin:3,leaveMin:4,phase:"saved"}),c=3;let m=null,f=n.onPauseChange?.(i=>{o||!m||(i?m.pause():m.resume())});return n.scene(a).then(i=>{if(o||!i)return;m=i,e==="shortcut"&&(c=5,p({mode:e,walkMin:5,leaveMin:2,phase:"street"})),i.attach(a);let d=!!(n.paused??n.reduced);i.play(e,p,d),a.classList.add("live")}),()=>{o=!0,f?.(),n.sceneNow()?.pause()}}}var $=()=>{let e=document.documentElement.dataset.motion;return e==="paused"?!0:e==="running"?!1:matchMedia("(prefers-reduced-motion: reduce)").matches},x=$(),y=new Set;window.addEventListener("nt:motion-change",e=>{let s=!!e.detail?.paused;s!==x&&(x=s,y.forEach(t=>t(x)))});function A(){let e=null,s=null,t=$();return{reduced:t,dark:!0,get paused(){return x},onPauseChange(n){return y.add(n),()=>y.delete(n)},scene(n){return s||(s=import("./scene-K6NWTRUC.js").then(a=>{try{e=a.createScene(n,{reduced:t,dark:!0,onLost:()=>n.closest(".in-3d")?.classList.remove("live")})}catch{e=null}return e}).catch(()=>null)),s},sceneNow:()=>e}}function P(e,s,t=!1){let n=A(),a=null;new IntersectionObserver(([l])=>{if(l.isIntersecting&&!a)a=s(n);else if(!l.isIntersecting&&a){if(t){n.sceneNow()?.pause();return}a(),a=null}},{rootMargin:"200px 0px"}).observe(e)}var g=document.querySelector('[data-demo="fast"]'),b=document.querySelector("[data-taps]");g&&P(g,e=>{let s=null,t=0,n=null,a=!1,l=()=>{a=!1,b?.classList.remove("is-on"),s=M(g,e);let c=g.querySelector(".in-race");n=new MutationObserver(()=>{c?.classList.contains("fading")&&(n?.disconnect(),s?.(),s=null,a=!0,b?.classList.add("is-on"),e.paused||(t=window.setTimeout(l,4200)))}),c&&n.observe(c,{attributes:!0,attributeFilter:["class"]})},o=e.onPauseChange?.(c=>{c?(clearTimeout(t),t=0):a&&l()});return e.paused?(s=M(g,e),a=!0,b?.classList.add("is-on")):l(),()=>{o?.(),n?.disconnect(),s?.(),clearTimeout(t),b?.classList.remove("is-on")}});var w=document.querySelector('[data-demo="walk"]');if(w){let e=C("shortcut");P(w,s=>e(w,s))}
