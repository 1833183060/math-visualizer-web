const labs=window.studioModels;
function mount(el){
    const lab=labs[el.dataset.lab],mini=el.hasAttribute('data-mini');
    el.innerHTML=(mini?'':'<h2>'+lab.title+'</h2><p>'+lab.intro+'</p>')+
      '<svg viewBox="0 0 600 305" role="img" aria-label="'+lab.title+'"></svg><output aria-live="polite"></output><div class="sliders">'+
      lab.controls.map(([label,min,max,step,value])=>'<label>'+label+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><b></b></label>').join('')+
      '</div><div class="row">'+(lab.play?'<button class="play">播放</button>':'')+'<button class="reset">复位</button><small></small></div>';
    const inputs=[...el.querySelectorAll('input')],play=el.querySelector('.play');
    let id;
    function render(){
      const values=inputs.map(i=>{i.nextElementSibling.textContent=i.value;return +i.value});
      const [svg,value,note]=lab.draw(...values);
      el.querySelector('svg').innerHTML=svg;
      el.querySelector('output').textContent=value;
      el.querySelector('small').textContent=note;
    }
    function stop(){if(play){cancelAnimationFrame(id);id=null;play.textContent='播放'}}
    if(play)play.onclick=()=>{
      if(id)return stop();
      const [i,max]=lab.play, input=inputs[i];
      let t0=performance.now(),start=+input.value;
      if(start>=max) start=0;
      play.textContent='暂停';
      function tick(now){
        input.value=start+(now-t0)*max/8000;
        render();
        if(+input.value>=max)stop();else id=requestAnimationFrame(tick);
      }
      id=requestAnimationFrame(tick);
    };
    el.querySelector('.reset').onclick=()=>{stop();inputs.forEach(i=>i.value=i.defaultValue);render()};
    el.oninput=()=>{stop();render()};
    render();
    return stop;
  }

const params=new URLSearchParams(location.search);
const desktop=location.pathname.match(/\/lab-([a-z0-9-]+)\.html$/);
const embedded=params.has('embed')||desktop;
if(params.has('embed'))document.body.classList.add('embed');
const select=document.querySelector('select'),panel=document.querySelector('.lab');
document.querySelector('nav').hidden=!!embedded;
for(const [key,model] of Object.entries(labs))select.add(new Option(model.title,key));
let stop;
function show(key){
  if(!Object.hasOwn(labs,key))throw Error('Unknown MathStudio experiment');
  if(stop)stop();
  panel.dataset.lab=select.value=key;
  document.title=labs[key].title+' · MathStudio';
  if(params.has('mini'))panel.dataset.mini='';
  stop=mount(panel);
}
show(desktop?.[1]||(params.get('feature')||'lift').replace(/^lab-/,''));
select.onchange=()=>{
  show(select.value);
  if(location.protocol!=='file:')history.replaceState(null,'','?feature=lab-'+select.value);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
if(parent!==window)new ResizeObserver(()=>{
  parent.postMessage({type:'mathstudio:height',height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)},'*');
}).observe(panel);
