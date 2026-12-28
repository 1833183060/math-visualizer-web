/* All coordinates are computed from the models. Controls use the units printed in each figure. */
(function () {
  const tau = Math.PI * 2, {cos,sin,sqrt} = Math;
  const f = (x,p=3) => String(+x.toFixed(p));
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const line = (a,b,c='axis') => '<line class="'+c+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>';
  const dot = (a,c='hot',r=6) => '<circle class="'+c+'" cx="'+a[0]+'" cy="'+a[1]+'" r="'+r+'"/>';
  const path = (pts,c='cold') => '<polyline class="'+c+'" points="'+pts.join(' ')+'"/>';
  const text = (x,y,t,c='') => '<text class="'+c+'" x="'+x+'" y="'+y+'">'+t+'</text>';
  const curve = (fn,c) => path(seq(161,i=>fn(i/160)),c);
  const frame = (x,y,w,h) => line([x-w,y],[x+w,y])+line([x,y-h],[x,y+h]);
  const labs={
    lift:{
      title:'平方根的两层', intro:'沿单位圆移动底点。第一圈结束时，看看右边的根落在哪里。',
      controls:[['绕行圈数',-2,2,.01,1]], play:[0,2],
      draw(t){
        let art='';
        for(const [x,n,label,c] of [[150,1,'底点  x','cold'],[450,2,'提升  y','hot']]){
          const p=u=>[x+94*cos(tau*u/n),149-94*sin(tau*u/n)];
          art+=frame(x,149,118,114)+dot([x,149],'guide',94)+text(x,21,label)+text(x+109,166,'1')+text(x-11,47,'i')
             +curve(u=>p(t*u),c)+line([x,149],p(t),c)+dot(p(t),c);
          if(n===2)art+=dot(p(t+1),'open',5);
          art+=text(x,290,(n===1?'x':'y')+' = '+f(cos(tau*t/n),2)+(sin(tau*t/n)<-1e-8?' − ':' + ')+f(Math.abs(sin(tau*t/n)),2)+'i');
        }
        return [art,'底点转角 '+f(360*t,1)+'°　·　根转角 '+f(180*t,1)+'°','实心点连续跟踪从 1 出发的根，空心点是另一个根。'];
      }
    },
    logarithm:{
      title:'对数如何累积圈数',intro:'左边回到原点右侧的 1 时，右边的提升回到了 0 吗？',
      controls:[['绕行圈数',-3,3,.01,1]],play:[0,3],
      draw(t){
        const p=u=>[152+98*cos(tau*u),150-98*sin(tau*u)];
        const q=[432,150-39*t];
        return [frame(152,150,120,118)+dot([152,150],'guide',98)+curve(u=>p(t*u))+dot(p(t),'cold')+text(152,292,'w = exp(2πit)')+frame(432,150,88,135)+line([432,150],q,'hot')+seq(7,i=>line([425,267-39*i],[439,267-39*i])+text(485,273-39*i,i===3?'0':2*(i-3)+'πi')).join('')+dot(q)+text(432,292,'连续对数'),'Im log w = '+f(2*t)+'π','从 0 开始连续延拓，纵轴每格相差 2πi。'];
      }
    },
    lattice:{
      title:'一个点的所有代表元',intro:'实心点沿两条基向量移动，观察空心点怎样回到基本域。试试负系数。',
      controls:[['实方向 s',-1,2,.01,1.35],['斜方向 t',-1,2,.01,.65],['Re τ',-.7,.7,.05,.35]],
      draw(s,t,a){
        const p=(u,v)=>[300+83*(u-.5+a*(v-.5)),150-83*(v-.5)];
        let art=seq(11,i=>line(p(i-5,-3),p(i-5,4))+line(p(-6,i-5),p(7,i-5))).join('');
        const x=s-Math.floor(s),y=t-Math.floor(t);
        art+=path([p(0,0),p(1,0),p(1,1),p(0,1),p(0,0)],'region')+seq(9,i=>seq(5,j=>dot(p(x+i-4,y+j-2),'muted',3)).join('')).join('');
        art+=line(p(s,t),p(x,y),'dash')+dot(p(s,t))+dot(p(x,y),'open',10);
        return [art,'代表元  '+f(x)+' + '+f(y)+'τ','τ = '+f(a)+' + i。两点相差 '+Math.floor(s)+' + ('+Math.floor(t)+')τ，同属一个等价类。'];
      }
    },
    pullback:{
      title:'沿着抛物面上升',intro:'在点 (s,t) 选一个单位速度。左图是等高线，右图是沿此方向截出的高度曲线与切线。',
      controls:[['位置 s',-1,1,.05,.5],['位置 t',-1,1,.05,.5],['方向角',0,360,1,45]],
      draw(s,t,angle){
        const a=cos(angle*tau/360),b=sin(angle*tau/360),d=2*(s*a+t*b);
        const p=(u,v)=>[147+65*u,148-65*v],q=(h,y)=>[447+110*h,245-34*y];
        const y=s*s+t*t;
        return [frame(147,148,128,128)+seq(5,i=>dot(p(0,0),'guide',65*sqrt(.65*(i+1)))).join('')+
           line(p(s,t),p(s+.8*a,t+.8*b),'hot')+dot(p(s,t),'cold')+dot(p(s+.8*a,t+.8*b))+frame(447,245,125,215)+
           curve(u=>{const h=u*1.8-.9;return q(h,y+d*h+h*h)})+line(q(-.9,y-.9*d),q(.9,y+.9*d),'hot')+dot(q(0,y))+text(147,292,'方向 (a,b)')+text(447,292,'高度 z(h)'),
           '高度变化率  '+f(d),'沿单位方向 (a,b) = ('+f(a)+', '+f(b)+')，高度导数为 2sa + 2tb。'];
      }
    },
    dual:{
      title:'抛物线下的最高直线',intro:'给定斜率 p，沿竖直方向移动直线。把偏移量调到 0，再改变斜率。',
      controls:[['斜率 p',-3,3,.05,1.5],['竖直偏移 δ',-1,1,.05,0]],
      draw(p,d){
        const q=(x,y)=>[300+103*x,229-44*y],b=d-p*p/4;
        return [frame(300,229,276,226)+curve(t=>{let x=4.6*t-2.3;return q(x,x*x)})+
          line(q(-3,-3*p+b),q(3,3*p+b),'hot')+line(q(p/2,0),q(p/2,p*p/4),'dash')+dot(q(p/2,p*p/4),'cold')+dot(q(p/2,p*p/4+d))+
          text(536,250,'x')+text(260,26,'y'),
          'x* = '+f(p/2)+'　·　f*(p) = '+f(p*p/4)+'　·　截距 '+f(b),
          d>0?'直线穿过抛物线，不再是下界。':d<0?'直线仍是下界，还能再上移 '+f(-d)+'。':'恰好相切，纵截距等于 −f*(p)。'];
      }
    },
    phase:{
      title:'谐振子的相轨道',intro:'设质量为 1、初始位移为 1、初始动量为 0。改变弹簧刚度，再播放一个周期。',
      controls:[['刚度 k',.25,4,.05,2],['周期进度',0,1,.005,.15]],play:[1,1],
      draw(k,t){
        const q=cos(tau*t),p=-sqrt(k)*sin(tau*t),pos=t=>[300+124*cos(tau*t),146+62*sqrt(k)*sin(tau*t)];
        return [frame(300,146,220,137)+curve(pos)+curve(u=>pos(u*t),'hot')+dot(pos(t))+text(527,166,'q')+text(281,20,'p')+text(440,167,'1')+text(278,92,'1'),
          'q = '+f(q)+'　·　p = '+f(p)+'　·　H = '+f((p*p+k*q*q)/2),
          '横轴每单位是纵轴的两倍宽。实际周期 T = '+f(tau/sqrt(k))+'，显示按周期归一化。'];
      }
    },
    mesh:{
      title:'有限元解与真解之间',intro:'求解 −u″ = 1，区间为 [0,3]，两端固定为零。把单元数翻倍，比较两条线之间最大的距离。',
      controls:[['单元数 n',2,18,1,3]],
      draw(n){
        const h=3/n,u=x=>x*(3-x)/2,q=x=>[50+500*x/3,247-184*u(x)],pts=seq(n+1,i=>q(i*h));
        const a=q(h/2);
        return [line([50,247],[568,247])+line([50,247],[50,18])+text(50,275,'0')+text(550,275,'3')+text(28,66,'1')+line([50,63],[550,63],'dash')+
          curve(t=>q(t*3))+path(pts,'hot')+pts.map(p=>dot(p,'hot',4)).join('')+line(a,[a[0],a[1]+184*h*h/8],'cold'),
          'h = '+f(h)+'　·　最大误差 '+f(h*h/8,5),'蓝线是真解 x(3−x)/2。此题的线性元解恰好在网格点吻合，每段中点的误差为 h²/8。'];
      }
    },
    error:{
      title:'外推会放大多少误差',intro:'用等间距点拟合直线，考察最后一个测量点右侧 k 个间距处的拟合位置。假设每次误差独立、同方差。',
      controls:[['点数 N',2,30,1,10],['外推距离 k',0,5,.1,.5]],
      draw(n,k){
        const r=x=>sqrt(1/n+12*(x-(n-1)/2)**2/(n*(n*n-1))),end=n-1+k,
          scale=114/Math.max(1,r(end)),q=(x,y)=>[45+500*x/end,145-scale*y];
        return [line(q(0,0),q(end,0))+line(q(0,1),q(end,1),'dash')+text(25,q(0,1)[1]+5,'σ')+
          curve(t=>q(t*end,r(t*end)))+curve(t=>q(t*end,-r(t*end)))+
          seq(n,i=>dot(q(i,0),'cold',4)).join('')+line(q(end,r(end)),q(end,-r(end)),'hot')+dot(q(end,r(end)))+text(45,290,'0')+text(545,290,f(end)),
          '拟合标准差  '+f(r(end),4)+' σ','两条蓝线给出拟合均值的 ±1 标准差。若预测一次新的独立测量，标准差为 '+f(Math.hypot(1,r(end)),4)+' σ。'];
      }
    },

    limits:{
      title:'二元极限的路径依赖',intro:'沿 y = mx 接近原点。把斜率从 0 调到 1，观察同一个函数的两条截线。',
      controls:[['斜率 m',-3,3,.05,1],['横坐标 x',.01,1,.01,.67]],
      draw(m,x){
        const p=(u,v)=>[146+95*u/Math.max(1,Math.abs(m)),147-95*v/Math.max(1,Math.abs(m))],q=(u,v)=>[342+211*u,147-191*v],y=m/(1+m*m);
        return [frame(146,147,117,116)+line(p(0,0),p(1.2,0),'cold')+line(p(0,0),p(1.2,1.2*m),'hot')+
          dot(p(x,x*m))+dot(p(0,0),'open')+text(146,292,'路径  y = mx')+
          frame(342,147,20,123)+line(q(0,0),q(1,0),'cold')+line(q(0,y),q(1,y),'hot')+dot(q(x,y))+dot(q(0,y),'open')+text(450,292,'xy / (x² + y²)'),
          'x = '+f(x)+'　·　y = '+f(x*m)+'　·　函数值 '+f(y),'在 x ≠ 0 时，沿直线的值恒为 m/(1+m²)。两条路径给出不同极限就能否定二元极限。'];
      }
    },
    hessian:{
      title:'Hessian 与临界点',intro:'沿任意方向截取 z = x² + λy²。改变 λ 的符号，观察原点的极小值何时变成鞍点。',
      controls:[['系数 λ',-1.5,1.5,.05,-1],['方向 θ°',0,180,1,60]],
      draw(l,d){
        const a=d*tau/360,u=cos(a),v=sin(a),h=u*u+l*v*v,p=(x,y)=>[153+100*x,143-100*y];
        return [frame(153,143,122,120)+dot(p(0,0),'guide',100)+
          seq(64,i=>{const a=i*tau/64;return dot(p(cos(a),sin(a)),cos(a)**2+l*sin(a)**2<0?'hot':'cold',3)}).join('')+
          line(p(-u,-v),p(u,v),'hot')+dot(p(u,v))+text(153,291,'单位方向')+frame(451,143,128,120)+
          curve(t=>[341+220*t,143-76*h*(2*t-1)**2],h<0?'hot':'cold')+dot([451,143])+text(451,291,'沿方向的截面'),
          'λ = '+l+'　·　方向二阶导数 '+f(2*h)+'　·　'+(l<0?'鞍点':l>0?'严格极小':'非严格极小'),
          'Hessian 的特征值为 2 和 2λ。λ = 0 时需回到原函数判断，此例在整条 y 轴取零。'];
      }
    },
    jacobian:{
      title:'雅可比与有向面积',intro:'让单位正方形经过线性映射 (x,y) ↦ (x + ay, by)。拖动 b 穿过零，跟踪方向和面积。',
      controls:[['剪切 a',-1,1,.05,.45],['伸缩 b',-1.5,1.5,.05,.9]],
      draw(a,b){
        const panel=(x,u,v,label)=>{
          const p=(s,t)=>[x+111*(s-.5+u*(t-.5)),146-111*v*(t-.5)];
          return frame(x,146,127,109)+path([p(0,0),p(1,0),p(1,1),p(0,1),p(0,0)],'region')+
          seq(5,i=>line(p(i/4,0),p(i/4,1))+line(p(0,i/4),p(1,i/4))).join('')+
          line(p(0,0),p(1,0),'cold')+line(p(0,0),p(0,1),'hot')+dot(p(0,0),'cold')+dot(p(0,1))+text(x,287,label);
        };
        return [panel(145,0,1,'单位方格')+panel(452,a,b,'映射后的方格'),
          'a = '+a+'　·　det J = '+b+'　·　面积 '+Math.abs(b)+'　·　'+(b>0?'保向':b<0?'反向':'退化为线段'),
          '剪切保持面积。换元时用 |det J|，有向面积保留符号。两幅图均以方格中心对齐。'];
      }
    },
    lagrange:{
      title:'约束圆上的极值',intro:'在单位圆上寻找 x + by 的最大值。目标直线与圆相切时，两个梯度平行。',
      controls:[['圆周角 θ°',0,360,1,45],['系数 b',-2,2,.05,1]],
      draw(d,b){
        const a=tau*d/360,x=cos(a),y=sin(a),v=x+b*y,n=Math.hypot(1,b),p=(u,w)=>[300+98*u,147-98*w];
        return [frame(300,147,253,130)+dot(p(0,0),'open',98)+line(p(x-3*b,y+3),p(x+3*b,y-3),'hot')+
          line(p(0,0),p(x,y),'cold')+dot(p(1/n,b/n),'open',8)+dot(p(x,y))+text(300,291,'x + by = '+f(v)),
          'θ = '+d+'°　·　切向导数 '+f(-y+b*x)+'　·　最大值 '+f(n),
          '红点是当前点，空心点是最大值点。导数为零也可能对应最小值。'];
      }
    },
    circulation:{
      title:'Green 公式与环流',intro:'向量场 F = (−y,x)。沿半径 r 的圆走一段，比较弧积分与扫过扇形上的旋度积分。',
      controls:[['半径 r',.3,2,.05,1.6],['转角 θ°',0,360,1,270]],play:[1,360],
      draw(r,d){
        const a=d*tau/360,p=(x,y)=>[300+54*x,145-54*y],q=t=>p(r*cos(t*a),r*sin(t*a));
        return [seq(9,i=>seq(5,j=>{const x=i-4,y=j-2;return line(p(x,y),p(x-.1*y,y+.1*x))}).join('')).join('')+
          dot(p(0,0),'guide',r*54)+path([p(0,0),...seq(101,i=>q(i/100)),p(0,0)],'region')+curve(q,'hot')+dot(q(1))+
          line(q(1),p(r*(cos(a)-.4*sin(a)),r*(sin(a)+.4*cos(a))),'cold')+text(300,291,'逆时针　·　旋度为 2'),
          '弧积分 '+f(a*r*r)+'　·　扇形面积 '+f(a*r*r/2)+'　·　旋度积分 '+f(a*r*r),
          '两条径向线段的线积分都是零，闭合边界的总环流等于 r²θ，θ 用弧度。'];
      }
    },
    cr:{
      title:'复导数为什么与方向无关',intro:'考察 F(x + iy) = ax + iy。在原点沿不同方向取复差商，看看它的轨迹何时缩为一点。',
      controls:[['水平倍率 a',.25,2.5,.05,2],['方向 θ°',0,180,1,45]],play:[1,180],
      draw(a,d){
        const t=d*tau/360,p=u=>[143+96*a*cos(u)/Math.max(1,a),144-96*sin(u)/Math.max(1,a)];
        const re=(a+1)/2+(a-1)*cos(2*t)/2,im=-(a-1)*sin(2*t)/2,q=(x,y)=>[327+x*91,144-y*91];
        return [frame(143,144,119,117)+curve(u=>p(tau*u))+line([143,144],p(t),'hot')+dot(p(t))+
          text(143,291,'单位圆的像')+line([315,144],[578,144])+line([327,27],[327,260])+
          dot(q((a+1)/2,0),'open',Math.abs(a-1)*45.5)+dot(q(re,im))+text(453,291,'差商所在的复平面'),
          'a = '+a+'　·　Re '+f(re)+'　·　Im '+f(im)+'　·　'+(a===1?'复可微':'无复导数'),
          '水平差商为 a，竖直差商为 1。左图为便于比较做了等比例缩放。'];
      }
    },
    power:{
      title:'局部重数与分歧',intro:'用 w = zⁿ 比较一个小圆与它的像。改变次数，观察目标点转过多少圈。',
      controls:[['次数 n',1,6,1,3],['半径 r',.4,1,.01,.88],['转角 θ°',0,360,1,40]],play:[2,360],
      draw(n,r,d){
        const a=d*tau/360;
        const panel=(x,v,t,label)=>{const p=[x+100*v*cos(t),142-100*v*sin(t)];return frame(x,142,125,118)+dot([x,142],'guide',100)+dot([x,142],'open',v*100)+line([x,142],p,'hot')+dot(p)+text(x,288,label)};
        return [panel(146,r,a,'z')+panel(451,r**n,n*a,'w = zⁿ'),
          'n = '+n+'　·　|w| = '+f(r**n,5)+'　·　像转过 '+f(n*d/360)+' 圈',
          '原点的局部次数为 n，分歧贡献为 n−1。非零目标值有 n 个不同的根。'];
      }
    },
    residue:{
      title:'极点穿过积分路径',intro:'沿逆时针单位圆积分 1/(z−a)。拖动实数 a，右图跟踪 z−a 绕原点的轨迹。',
      controls:[['极点 a',-1.6,1.6,.05,.4],['路径进度',0,1,.005,.18]],play:[1,1],
      draw(a,t){
        const left=u=>[147+81*cos(tau*u),143-81*sin(tau*u)],right=u=>[448+49*(cos(tau*u)-a),143-49*sin(tau*u)];
        return [frame(147,143,133,115)+curve(left)+dot([147+81*a,143])+dot(left(t),'cold')+text(147,290,'z 平面　·　红点为极点')+
          frame(448,143,133,115)+curve(right)+curve(u=>right(t*u),'hot')+dot(right(t))+dot([448,143],'cold',4)+text(448,290,'平移后的 z − a'),
          'a = '+a+'　·　整圈积分 '+(Math.abs(a)===1?'未定义':Math.abs(a)<1?'2πi':'0')+'　·　进度 '+f(t*100)+'%',
          Math.abs(a)===1?'极点在路径上，普通路径积分不存在。':'留数为 1。整圈积分等于 2πi 乘以右图曲线对原点的绕数。'];
      }
    },
    series:{
      title:'几何级数的收敛圆',intro:'对比部分和 1 + z + ⋯ + zⁿ 与 1/(1−z)。将半径推到 1 附近再增加阶数。',
      controls:[['半径 r',.1,1.1,.01,.88],['辐角 θ°',0,180,1,55],['阶数 n',1,30,1,9]],
      draw(r,d,n){
        const a=d*tau/360,x=r*cos(a),y=r*sin(a),den=(1-x)**2+y*y;
        let u=0,v=0;const pts=[[0,0]];
        for(let j=0;j<=n;j++){u+=r**j*cos(a*j);v+=r**j*sin(a*j);pts.push([u,v])}
        const target=den?[(1-x)/den,y/den]:null;
        const scale=118/Math.max(1,...pts.flat().map(Math.abs),...((target||[]).map(Math.abs)));
        const q=([h,k])=>[435+scale*h,143-scale*k];
        return [frame(141,143,118,117)+dot([141,143],'guide',99)+dot([141+99*x,143-99*y])+text(141,292,'z 与单位圆')+
          frame(435,143,136,124)+path(pts.map(q))+dot(q([u,v]))+(target?dot(q(target),'open',9):'')+text(435,292,'部分和与目标值'),
          'r = '+r+'　·　n = '+n+'　·　'+(den?'距离 '+f(r**(n+1)/sqrt(den),6):'目标值未定义'),
          '右图自动缩放。空心点为有理函数的值。只有 |z| < 1 时，部分和才收敛到它。'];
      }
    },
    sphere:{
      title:'球极投影与无穷远点',intro:'取经过北极的截面。连接北极和球面上的点，延长到赤道平面。',
      controls:[['余纬 θ°',0,180,1,65]],
      draw(d){
        const a=d*tau/360,x=sin(a),z=cos(a),r=d===0?Infinity:1/Math.tan(a/2),p=(x,z)=>[157+105*x,150-105*z];
        return [line([29,150],[575,150])+dot(p(0,0),'open',105)+line(p(0,1),p(x,z),'hot')+line(p(0,1),p(Math.min(3.9,r),r>3.9?1-3.9/r:0),'hot')+line(p(0,0),p(x,z),'cold')+
          dot(p(x,z),'cold')+(r<3.9?dot(p(r,0)):'')+text(157,26,'北极')+text(460,180,'赤道平面')+text(346,286,'θ = '+d+'°'),
          'θ = '+d+'°　·　投影半径 '+(d===0?'∞':f(r))+(d>0&&r>=3.9?'（超出画面）':''),
          '单位球上投影半径为 cot(θ/2)。北极在有限坐标图之外，改用倒数坐标时对应 0。'];
      }
    },

    sixfold:{
      title:'六重映射的原像',intro:'对 w = t³ + t⁻³ 取实数目标值。先解 q² − wq + 1 = 0，再对每个 q 开三次方。',
      controls:[['目标值 w',-4,4,.05,1]],
      draw(w){
        const real=Math.abs(w)>=2,delta=sqrt(Math.abs(w*w-4))/2;
        let art=frame(300,145,235,129)+dot([300,145],'guide',78);
        for(const sign of [-1,1]){
          if(!delta&&sign<0)continue;
          const x=w/2+(real?sign*delta:0),y=real?0:sign*delta,r=Math.cbrt(Math.hypot(x,y)),a=Math.atan2(y,x);
          for(let j=0;j<3;j++){
            const t=(a+tau*j)/3,p=[300+78*r*cos(t),145-78*r*sin(t)];
            art+=dot(p,sign>0?'hot':'cold',6)+(!delta?dot(p,'open',11):'');
          }
        }
        return [art+text(300,293,'t 平面　·　虚线为单位圆'),
          'w = '+w+'　·　不同原像 '+(delta?6:3)+'　·　每个原像的局部次数 '+(delta?1:2),
          '两色对应 q 的两个根。w = ±2 时它们合并，每对原像变为一个二重原像。这里只显示有限实目标值。'];
      }
    },
    genus:{
      title:'双覆盖与分歧计数',intro:'取球面的连通二重覆盖，所有分歧点都为简单分歧。增添一对分歧值，比较割线与种数。',
      controls:[['分歧值对数',1,6,1,2]],
      draw(n){
        const row=y=>path([[41,y-46],[559,y-46],[559,y+46],[41,y+46],[41,y-46]],'region')+
           seq(n,i=>{const x=45+(i+.5)*510/n;return line([x-24,y],[x+24,y],'hot')+dot([x-24,y])+dot([x+24,y])}).join('');
        return [row(75)+row(221)+text(300,154,'对应的割口交叉粘合'),
          '分歧值 '+2*n+'　·　χ = '+(4-2*n)+'　·　种数 g = '+(n-1),
          '矩形示意两张球面上的坐标区域。黎曼–赫尔维茨公式给出 2−2g = 4−2n，n 是割线条数。'];
      }
    },
    divisor:{
      title:'球面上的极点与截面',intro:'在黎曼球面上给定 D = n·∞。逐个检查单项式 zᵏ 能否属于 L(D)。',
      controls:[['次数 n',-2,8,1,2],['单项式 k',0,9,1,2]],
      draw(n,k){
        return [seq(10,i=>{const x=58+54*i;return line([x,146],[x,146-i*11],i<=n?'cold':'dash')+dot([x,146-i*11],i<=n?'cold':'muted',7)+text(x,181,''+i)+(i===k?dot([x,146-i*11],'open',15):'')}).join('')+
          line([29,146],[570,146])+text(300,227,'横轴 k　·　蓝点为允许的单项式')+text(300,268,'ord∞(zᵏ) = −k'),
          'n = '+n+'　·　n − k = '+(n-k)+'　·　ℓ(D) = '+Math.max(0,n+1),
          '有限处无极点的有理函数是多项式。在无穷远处要求 n−k ≥ 0。'+(k<=n?'所选单项式满足条件。':'所选单项式不满足条件。')];
      }
    },
    bundle:{
      title:'过渡函数与绕数',intro:'两张局部图沿赤道重叠。取过渡函数 g(z) = zᵐ，比较底点与过渡因子的相位。',
      controls:[['指数 m',-4,4,1,-2],['赤道角 θ°',0,360,1,75]],play:[1,360],
      draw(m,d){
        const a=d*tau/360;
        const dial=(x,t,label)=>{const p=[x+97*cos(t),146-97*sin(t)];return frame(x,146,119,115)+dot([x,146],'open',97)+line([x,146],p,'hot')+dot(p)+text(x,290,label)};
        return [dial(150,a,'重叠区的单位圆')+dial(450,m*a,'过渡因子'),
          'm = '+m+'　·　累积转角 '+m*d+'°　·　当前圈数 '+f(m*d/360),
          '按逆时针方向读 g。交换两张图时过渡因子取倒数，绕数变号。'];
      }
    },
    jacobi:{
      title:'球面测地线与共轭点',intro:'从单位球北极发出相邻经线。观察它们在南极会合时，横向 Jacobi 场的长度。',
      controls:[['弧长 s / π',0,2,.005,.65],['经差 δ°',5,80,1,45]],play:[0,2],
      draw(t,d){
        const a=t*Math.PI,b=d*tau/360,p=(s,w)=>[146+105*sin(s)*cos(w),145-105*cos(s)],q=u=>[324+246*u,227-163*Math.abs(sin(tau*u))];
        return [dot([146,145],'guide',105)+curve(u=>p(tau*u,0))+curve(u=>p(tau*u,b),'hot')+dot(p(a,0),'cold')+dot(p(a,b))+
          text(146,291,'经线的正投影')+line([324,227],[577,227])+line([324,227],[324,40])+curve(q)+dot(q(t/2))+
          text(447,252,'π')+text(569,252,'2π')+text(451,290,'|J(s)| = |sin s|'),
          's = '+t+'π　·　场长 '+f(Math.abs(sin(a)))+'　·　两点弦长 '+f(2*Math.abs(sin(a))*sin(b/2)),
          '场长是经度变化每弧度引起的位移率，弦长用三维坐标计算。第一个正零点 s = π 对应南极。'];
      }
    },
    variation:{
      title:'固定端点与第一变分',intro:'在 [0,1] 上扰动直线，取 y = x + ε sin(πx)。观察能量 E = ½∫(y′)² dx 的变化。',
      controls:[['扰动 ε',-.6,.6,.01,.35]],
      draw(e){
        const p=(x,y)=>[46+210*x,247-178*y],q=x=>[452+190*x,233-194*(Math.PI*x/2)**2];
        return [line(p(0,0),p(1,1),'dash')+curve(t=>p(t,t+e*sin(Math.PI*t)))+dot(p(0,0))+dot(p(1,1))+
          text(151,292,'两端保持不动')+line([322,233],[582,233])+line([452,31],[452,269])+curve(t=>q(1.2*t-.6))+dot(q(e))+text(452,292,'能量随 ε 变化'),
          'ε = '+e+'　·　E = '+f(.5+(Math.PI*e/2)**2,5)+'　·　dE/dε = '+f(Math.PI**2*e/2),
          '交叉项积分为零，所以 E = 1/2 + π²ε²/4。ε = 0 时第一变分为零。'];
      }
    },
    symplectic:{
      title:'相平面的面积保持',intro:'对单位方格施加辛剪切 q′ = q + hp，再对 p 乘以 c。哪一步改变了辛面积？',
      controls:[['剪切 h',-1.5,1.5,.05,.65],['纵向倍率 c',.3,2,.05,1]],
      draw(h,c){
        const p=(q,r)=>[300+126*(q+h*r),145-126*c*r];
        return [frame(300,145,220,137)+path([[237,82],[363,82],[363,208],[237,208],[237,82]],'dash')+
          seq(7,i=>line(p(-.5,i/6-.5),p(.5,i/6-.5),'cold')+line(p(i/6-.5,-.5),p(i/6-.5,.5),'cold')).join('')+
          dot(p(.5,.5))+text(537,169,'q')+text(279,25,'p')+text(300,299,'虚线为初始方格'),
          'h = '+h+'　·　面积比 '+c+'　·　'+(c===1?'保持辛形式':'改变辛形式'),
          '此二维模型满足 dq′ ∧ dp′ = c dq ∧ dp。更高偶数维中，只检查体积不能判定辛性。'];
      }
    },
    rotations:{
      title:'一参数子群与旋转生成元',intro:'固定角速度 ω。让 t 变化，观察 exp(tωJ) 作用在第一个基向量上的结果和切向速度。',
      controls:[['角速度 ω',-3,3,.1,1],['时间 t',0,6.3,.01,1.2]],play:[1,6.3],
      draw(w,t){
        const x=cos(w*t),y=sin(w*t),p=(a,b)=>[163+94*a,148-94*b];
        return [frame(163,148,130,133)+dot(p(0,0),'guide',94)+line(p(0,0),p(x,y),'cold')+line(p(0,0),p(-y,x),'dash')+
          line(p(x,y),p(x-.28*w*y,y+.28*w*x),'hot')+dot(p(x,y),'cold')+dot(p(x-.28*w*y,y+.28*w*x))+
          text(436,57,'R(t) ∈ SO(2)')+text(390,123,f(x))+text(508,123,f(-y))+text(390,180,f(y))+text(508,180,f(x))+
          text(444,250,'det R(t) = 1'), 'ωt = '+f(w*t)+' rad　·　速率 '+f(Math.abs(w)),
          'J 把向量逆时针旋转 90°。红线段表示速度的 0.28 倍，虚线是旋转后的第二个基向量。'];
      }
    },
    bracket:{
      title:'不交换的两次剪切',intro:'A 把 (x,y) 送到 (y,0)，B 把它送到 (0,x)。在 v = (1,1) 上交换两次指数映射的次序。',
      controls:[['步长 t',0,1,.01,.55]],
      draw(t){
        const p=(x,y)=>[101+135*x,273-80*y],v=p(1,1),a=p(1+t+t*t,1+t),b=p(1+t,1+t+t*t);
        return [line([90,273],[563,273])+line([101,273],[101,13])+path([v,p(1,1+t),a])+path([v,p(1+t,1),b],'hot')+
          line(a,b,'dash')+dot(a,'cold')+dot(b)+dot(v,'cold',4)+text(219,215,'v')+text(77,64,'y')+text(556,294,'x'),
          't = '+t+'　·　两终点之差 ('+f(t*t,4)+', '+f(-t*t,4)+')',
          '蓝线先 B 后 A，红线先 A 后 B。因为 A² = B² = 0，差恰为 t²[A,B]v，且 [A,B]v = (1,−1)。'];
      }
    },
    roots:{
      title:'A₂ 根系与 Weyl 反射',intro:'选择一条根 α，拖动单位向量 v。观察 sα(v) 如何沿 α 方向翻转。',
      controls:[['根编号',0,5,1,1],['方向 θ°',0,360,1,15]],
      draw(n,d){
        const a=n*tau/6,b=d*tau/360,c=2*a+Math.PI-b,p=(u,r=1)=>[300+108*r*cos(u),148-108*r*sin(u)];
        return [dot([300,148],'guide',108)+seq(6,j=>line([300,148],p(j*tau/6),j===n?'hot':'axis')+dot(p(j*tau/6),j===n?'hot':'muted',5)).join('')+
          line(p(a+Math.PI/2,1.26),p(a-Math.PI/2,1.26),'dash')+line([300,148],p(b),'cold')+dot(p(b),'cold')+
          line(p(b),p(c),'hot')+dot(p(c),'open',9)+text(96,85,'蓝点 v')+text(493,218,'空心点 sα(v)'),
          'α 方向 '+60*n+'°　·　内积 '+f(cos(b-a))+'　·　反射角 '+f((360+120*n+180-d)%360)+'°',
          '红色半径是所选的单位根，虚线为垂直于它的镜面。反射保持长度并置换这六条根。'];
      }
    },
    character:{
      title:'圆群的整数权',intro:'同一个圆群元素 z = exp(iθ) 在权 m 的一维表示下作怎样的旋转？',
      controls:[['整数权 m',-5,5,1,2],['角度 θ°',0,360,1,50]],play:[1,360],
      draw(m,d){
        const a=d*tau/360,p=t=>[135+98*cos(t),144-98*sin(t)],q=t=>[300+268*t,144-96*cos(m*t*tau)];
        return [dot([135,144],'guide',98)+line([135,144],p(a),'cold')+dot(p(a),'cold')+line([135,144],p(m*a),'hot')+dot(p(m*a))+
          text(135,291,'z 与 zᵐ')+line([300,144],[570,144])+curve(q)+dot(q(d/360))+text(437,291,'Re χₘ = cos(mθ)'),
          'm = '+m+'　·　Re χₘ = '+f(cos(m*a))+'　·　Im χₘ = '+f(sin(m*a)),
          '红点对应表示值。权为 0 时表示恒为 1。负权使转动反向，导出表示在生成元处的值为 im。'];
      }
    },

    hats:{
      title:'帽函数与全局装配',intro:'把 [0,1] 均分为 n 个线性单元。选一个内部节点，观察左右单元如何共同贡献刚度矩阵的一行。',
      controls:[['单元数 n',3,10,1,5],['节点选择 %',0,100,1,50]],
      draw(n,s){
        const j=1+Math.round((n-2)*s/100),x=i=>35+i*298/n,h=208/(n+1);
        let art=line([35,215],[335,215])+seq(n+1,i=>dot([x(i),215],i===j?'hot':'cold',4)).join('')+
          path([[x(j-1),215],[x(j),56],[x(j+1),215]],'region')+line([x(j-1),215],[x(j),56],'cold')+line([x(j),56],[x(j+1),215],'hot')+
          text(x(j),39,'φ'+j)+text(180,273,'支撑区间与网格');
        for(let r=0;r<=n;r++)for(let c=0;c<=n;c++){
          const active=Math.abs(r-c)<=1;
          art+='<rect x="'+(365+c*h)+'" y="'+(23+r*h)+'" width="'+(h-1)+'" height="'+(h-1)+'" fill="'+
            (!active?'#dce7e6':r===j?(c===j?'#c64e2d':'#edac90'):(r===c?'#137975':'#80bdb5'))+'"/>';
        }
        return [art+text(470,273,'全局刚度矩阵'),
          'h = 1/'+n+'　·　第 '+j+' 行非零值　−'+n+'，'+2*n+'，−'+n,
          '图示施加边界条件前的刚度矩阵，节点编号从 0 开始。左右单元各向对角元贡献 1/h。'];
      }
    },
    weak:{
      title:'弱形式与试探函数',intro:'在 [0,1] 上取 −u″ = 1 和齐次端点条件。用中点帽函数 φ 构造 uₕ = cφ，再用 φ 检验。',
      controls:[['系数 c',0,.25,.005,.08]],
      draw(c){
        const p=(x,y)=>[49+503*x,246-818*y];
        return [line(p(0,0),p(1,0))+line(p(0,0),p(0,.27))+curve(t=>p(t,t*(1-t)/2))+
          path([p(0,0),p(.5,c),p(1,0)],'hot')+dot(p(.5,c))+text(297,279,'x = 1/2')+text(49,279,'0')+text(552,279,'1'),
          '∫uₕ′φ′ = '+f(4*c)+'　·　∫φ = 0.5　·　残量 '+f(4*c-.5),
          '蓝线是真解。取 c = 1/8 时，两侧积分相等。仅对这个一维试探空间，检验一个基函数就足够。'];
      }
    },
    pca:{
      title:'点列的正交直线拟合',intro:'移动中间测量点，比较正交最小二乘直线和最大垂直偏差。质心随所有点一起移动。',
      controls:[['中点偏差',-1.5,1.5,.025,.65],['倾角 θ°',-75,75,1,18]],
      draw(e,d){
        const a=d*tau/360;
        const scale=53,xy=(u,v)=>[300+scale*(u*cos(a)-v*sin(a)),147-scale*(u*sin(a)+v*cos(a))],v=e/5;
        return [line(xy(-2.4,v),xy(2.4,v),'cold')+seq(5,j=>{const pt=xy(j-2,j===2?e:0);return line(pt,xy(j-2,v),'dash')+dot(pt,j===2?'hot':'cold')}).join('')+
          dot(xy(0,v),'open',10)+text(300,296,'空心点为质心　·　虚线为正交残差'),
          '偏差 '+e+'　·　拟合倾角 '+d+'°　·　最大残差 '+f(4*Math.abs(e)/5),
          '五点等距且仅中点沿法向偏移。此对称例中，主方向不变，拟合线沿法向平移偏差的 1/5。'];
      }
    },
    riemannsum:{
      title:'二重积分的矩形和',intro:'在单位正方形上积分 x² + y²。细分网格，比较左下角取样和中点取样。',
      controls:[['每边份数 n',1,20,1,4],['取样偏移',0,1,.05,.5]],
      draw(n,u){
        let art='',sum=0;const h=240/n;
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const v=((i+u)**2+(j+u)**2)/(n*n);
          sum+=v/(n*n);
          art+='<rect x="'+(70+h*i)+'" y="'+(267-h*(j+1))+'" width="'+h+'" height="'+h+'" fill="#147a7b" fill-opacity="'+(.05+.45*v)+'" stroke="white" stroke-width=".8"/>'+dot([70+h*(i+u),267-h*(j+u)],'hot',Math.min(4,h/8));
        }
        return [art+text(190,294,'x')+text(48,34,'y')+text(454,101,'精确积分  2/3')+text(454,151,'矩形数  '+n*n)+text(454,201,'面积  1/'+n*n),
        'n = '+n+'　·　矩形和 '+f(sum,6)+'　·　误差 '+f(sum-2/3,6),'每个红点是一个采样点。颜色越深，样本值越大。误差按矩形和减去精确积分计算。'];
      }
    },

    average:{
      title:'圆周平均值与采样',intro:'在单位圆上等角取 N 个点，观察 f(z) = 1 + zᵐ 的样本平均值。什么时候采样会产生误导？',
      controls:[['采样数 N',2,24,1,6],['幂次 m',1,12,1,3]],
      draw(n,m){
        let art=dot([145,143],'guide',102)+dot([452,143],'guide',102);
        for(let j=0;j<n;j++){
          const a=tau*j/n;
          art+=dot([145+102*cos(a),143-102*sin(a)],'cold',5)+dot([452+102*cos(m*a),143-102*sin(m*a)],'cold',5);
        }
        const mean=m%n===0?2:1;
        return [art+dot([452,143],'open',8)+dot([452+102*(mean-1),143])+text(145,288,'单位圆上的样本')+text(452,288,'像与样本均值'),
          'N = '+n+'　·　离散均值 '+mean+'　·　圆周积分平均值 1',
          '空心点是 f(0)，红点是样本平均值。N 整除 m 时所有样本的像重合，有限采样不能代替积分。'];
      }
    },
    fourier:{
      title:'半圆轮廓与指数衰减',intro:'沿半径 R 的半圆观察 exp(iaz) 的模。改变 a 的正负，比较上、下半圆上的指数因子。',
      controls:[['参数 a',-2,2,.05,1],['半径 R',1.2,6,.1,3],['角度 θ°',0,180,1,75]],play:[2,180],
      draw(a,r,d){
        const b=d*tau/360,p=t=>[149+104*cos(t),145-104*sin(t)];
        const q=t=>[341+224*t,145-106*a*r*sin(t*Math.PI)/12];
        return [frame(149,145,132,125)+curve(u=>p(u*tau))+dot(p(b))+dot(p(-b),'cold')+
          dot([149,145-104/r],'open',5)+dot([149,145+104/r],'open',5)+text(149,291,'极点 ±i 与积分圆')+
          line([331,145],[577,145])+curve(t=>q(t))+curve(t=>[q(t)[0],290-q(t)[1]],'hot')+dot(q(d/180),'cold')+dot([q(d/180)[0],290-q(d/180)[1]])+
          text(451,290,'log |exp(iaz)|'),
          'a = '+a+'　·　上半圆 '+f(-a*r*sin(b))+'　·　下半圆 '+f(a*r*sin(b)),
          '显示对数模，红色为上半圆。对于 exp(iaz)/(z²+1)，a > 0 时在上半平面闭合，a < 0 时选下半平面。'];
      }
    },
    projective:{
      title:'射影坐标与度量',intro:'考察复射影直线上的 [1:z]，令 z 为非负实数。在两个坐标图中比较同一切向量的长度。',
      controls:[['坐标 z',.2,4,.05,1.5],['速度 v',.2,1,.05,.6]],
      draw(z,v){
        const w=1/z,s=v/(z*z),a=v/(1+z*z),b=s/(1+w*w);
        const chart=(x,t,label)=>frame(x,147,122,119)+curve(u=>[x-111+222*u,147-100/(1+(10*u-5)**2)])+
           line([x+t*22.2,147],[x+t*22.2,147-100/(1+t*t)],'hot')+dot([x+t*22.2,147-100/(1+t*t)])+text(x,265,label);
        return [chart(147,z,'z = '+f(z))+chart(452,w,'w = 1/z = '+f(w)),
          'z = '+z+'　·　两图长度 '+f(a,5)+' 与 '+f(b,5),
          '取势 log(1+|z|²)，蓝线为长度因子 1/(1+|z|²)。倒数图速度大小为 |v|/|z|²，乘上相应因子得到同一长度。'];
      }
    },
    rotation3:{
      title:'Rodrigues 公式与旋转轴',intro:'把向量分成平行和垂直于转轴的部分。沿轴观察圆周，再从侧面看轴向分量。',
      controls:[['转角 θ°',0,360,1,40],['轴向分量',-1,1,.05,.5]],play:[0,360],
      draw(d,z){
        const a=d*tau/360,x=cos(a),y=sin(a);
        return [frame(144,145,119,119)+dot([144,145],'guide',96)+line([144,145],[240,145],'dash')+
          line([144,145],[144+96*x,145-96*y],'cold')+dot([144+96*x,145-96*y])+text(144,291,'垂直平面 (x,y)')+
          frame(451,145,121,117)+line([355,145-96*z],[547,145-96*z],'dash')+
          line([451,145],[451+96*x,145-96*z],'cold')+dot([451+96*x,145-96*z])+text(451,291,'侧视图 (x,z)'),
          'θ = '+d+'°　·　坐标 ('+f(x)+', '+f(y)+', '+z+')　·　长度 '+f(Math.hypot(1,z)),
          '取单位轴 e₃。v = (1,0,z) 旋转后为 cos θ e₁ + sin θ e₂ + z e₃。两个投影使用相同的比例。'];
      }
    },
    nilpotent:{
      title:'幂零矩阵与指数截断',intro:'让三阶 Jordan 块 N 依次作用于 e₃。比较 exp(tN)e₃ 中各阶项的贡献。',
      controls:[['时间 t',-1.8,1.8,.05,1.1],['保留阶数 k',0,4,1,2]],
      draw(t,k){
        const v=[k>=2?t*t/2:0,k>=1?t:0,1];
        return [seq(3,j=>{const y=58+80*j;return text(70,y+7,['e₁','e₂','e₃'][j])+line([125,y],[543,y])+line([338,y-16],[338,y+16])+
          line([338,y],[338+104*v[j],y],j===1?'hot':'cold')+dot([338+104*v[j],y],j===1?'hot':'cold')}).join('')+
          text(300,281,'N e₃ → e₂，N e₂ → e₁，N e₁ → 0'),
          't = '+t+'　·　k = '+k+'　·　截断误差 '+f(Math.hypot(t*t/2-v[0],t-v[1])),
          'N 的两个非零元在第一条上副对角线上。N³ = 0，因此指数在二阶就精确终止。'];
      }
    },
    hurwitz:{
      title:'三处分歧与赫尔维茨上界',intro:'设商曲面是球面，三个分歧指数为 2、3、c。将 c 从 6 调到 7，观察 Δ 的符号。',
      controls:[['分歧指数 c',3,14,1,7],['种数 g',2,12,1,3]],
      draw(c,g){
        const delta=(c-6)/(6*c);
        return [line([40,177],[562,177])+seq(12,i=>{
          const j=i+3,x=66+42*i,y=177-532*(j-6)/(6*j);
          return line([x,177],[x,y],j===c?'hot':'cold')+dot([x,y],j===c?'hot':'cold',j===c?8:4)+text(x,291,''+j);
        }).join('')+text(300,46,'Δ = 1 − 1/2 − 1/3 − 1/c'),
          'c = '+c+'　·　Δ = '+f(delta,5)+'　·　'+(delta>0?'群阶候选 '+f((2*g-2)/delta):'与 g ≥ 2 不相容'),
          '在这一族中，最小正值是 1/42。群阶必须是整数且满足其他条件，正值本身不能保证存在这种群作用。'];
      }
    },
    structure:{
      title:'复结构与相容内积',intro:'取 J(x,y) = (−ay,x/a)，比较 v、Jv 和 J²v。切换倍率，观察哪些长度保持不变。',
      controls:[['倍率 a',.5,2,.05,1.5],['方向 θ°',0,360,1,38]],
      draw(a,d){
        const b=tau*d/360,x=cos(b),y=sin(b),u=-a*y,v=x/a;
        const panel=(c,m,n,label)=>{
          const p=(x,y)=>[c+56*x*m,145-56*y*n];
          return frame(c,145,128,123)+line(p(0,0),p(x,y),'cold')+dot(p(x,y),'cold')+line(p(0,0),p(u,v),'hot')+dot(p(u,v))+
            line(p(0,0),p(-x,-y),'dash')+text(c,292,label);
        };
        return [panel(147,1,1,'欧氏坐标')+panel(450,1/a,1,'坐标 (x/a, y)'),
          'a = '+a+'　·　欧氏内积 '+f(x*u+y*v)+'　·　相容内积 '+f(x*u/(a*a)+y*v),
          '蓝线为 v，红线为 Jv，虚线为 J²v = −v。内积 g(v,v) = x²/a² + y² 使 J 成为等距旋转。'];
      }
    },
    expression:{
      title:'相等的表达式能否替换',intro:'把 a + b 换成整数 c。切换上下文，看看数值相等能否保证输出相等。',
      controls:[['上下文 0 求值 · 1 深度',0,1,1,1],['a',0,5,1,2],['b',0,5,1,3],['c',0,10,1,5]],
      draw(depth,a,b,c){
        const x=depth?1:a+b,y=depth?0:c;
        const node=(u,v,label)=>dot([u,v],'open',24)+text(u,v+6,label);
        const art=text(150,26,'表达式 A')+text(450,26,'表达式 B')+
          line([133,103],[95,158])+line([167,103],[205,158])+node(150,84,'+')+node(80,178,a)+node(220,178,b)+node(450,84,c)+
          line([300,45],[300,268],'guide')+text(150,262,'C(A) = '+x)+text(450,262,'C(B) = '+y);
        return [art,'求值 '+(a+b)+(a+b===c?' = ':' ≠ ')+c+'　·　'+(depth?'深度':'数值')+'输出 '+x+(x===y?' = ':' ≠ ')+y,
          a+b!==c?'替换的前提不成立。先把 c 调到 a + b。':depth?'深度按最长路径的边数计算。这个反例说明按数值替换可能改变语法树深度。':'求值只读表达式的值。切换到深度，比较两个语法树的结构。'];
      }
    },
    polynomial:{
      title:'有限域上两种相等',intro:'在 𝔽₂ 上逐个切换系数，比较多项式本身和它在所有输入上的取值。',
      controls:[['二次项 a',0,1,1,1],['一次项 b',0,1,1,1],['常数项 c',0,1,1,0]],
      draw(a,b,c){
        const vals=[c,(a+b+c)%2],zero=!vals.some(Boolean);
        let art=text(145,30,'P = aX² + bX + c')+text(448,30,'输入 x　　　输出 P(x)');
        for(const [i,v] of [a,b,c].entries()){
          const u=65+80*i;
          art+=line([u,212],[u,90],'guide')+dot([u,212-122*v],v?'hot':'cold',9)+text(u,258,['X²','X','1'][i]);
        }
        for(const [i,v] of vals.entries()){
          art+=line([383,90+i*122],[512,90+v*122],v?'hot':'cold')+dot([383,90+i*122],'cold')+text(352,96+i*122,i)+dot([512,90+i*122],'hot')+text(545,96+i*122,i);
        }
        return [art,'系数 ('+[a,b,c].join(', ')+')　·　'+(a||b||c?'非零多项式':'零多项式')+'　·　'+(zero?'零函数':'非零函数'),
          '左图纵坐标为系数，右图穷举 0、1。在 𝔽₂ 中加减相同，X² + X 在两点都取零。'];
      }
    },
    beam:{
      title:'束宽与被剪掉的最优路径',intro:'每步保留得分最高的 k 条路径。先只保留一条，再放宽束宽，看哪条路径能到达终点。',
      controls:[['B 的额外得分',0,9,1,5],['束宽 k',1,2,1,1]],
      draw(b,k){
        const leaves=[7,6,4+b,5],best=Math.max(...leaves),got=Math.max(...leaves.slice(0,k*2));
        let art=text(300,24,'起点 0');
        for(let i=0;i<2;i++){
          const x=150+i*300,c=i>=k?'guide':'cold';
          art+=line([300,38],[x,97],c)+text(x,122,i?'B  +4':'A  +6');
          for(let j=0;j<2;j++){
            const n=2*i+j,u=x+75*(2*j-1),v=leaves[n];
            art+=line([x,136],[u,220],c)+dot([u,220],v===best?'hot':i>=k?'muted':'cold')+
              text(u,252,'+'+[1,0,b,1][n])+text(u,287,'总分 '+v);
          }
        }
        return [art,'束宽 '+k+'　·　B₁ 得分 '+(4+b)+'　·　搜索结果 '+got+'　·　全局最优 '+best,
          '使用累加分数，虚线是被剪掉的分支，红点是全树最优叶。'+(best>got?'B 的前缀分低，后续高分无法补救。':'当前保留了至少一条最优路径。')];
      }
    },
    pooling:{
      title:'PointNet 的对称聚合',intro:'重排四个点，再移动 D。观察输入顺序、首点特征和逐维最大值分别怎样变化。',
      controls:[['循环移位',0,3,1,1],['D 的横坐标',0,5,1,3],['D 的纵坐标',0,5,1,2]],
      draw(k,x,y){
        const pts=[[1,3],[4,1],[2,4],[x,y]],X=Math.max(4,x),Y=Math.max(4,y);
        let art=line([35,35],[35,258])+line([35,258],[270,258])+text(438,28,'次序　　 x　　 y');
        const p=(u,v)=>[35+42*u,258-42*v];
        art+=line(p(0,Y),p(X,Y),'dash')+line(p(X,0),p(X,Y),'dash')+dot(p(X,Y),'open',13);
        const order=seq(4,i=>(i+k)%4);
        order.forEach((j,i)=>{
          const [u,v]=pts[j],h=68+i*43;
          art+=dot(p(u,v),j===3?'hot':'cold',j===3?5:8)+text(350,h,'ABCD'[j])+text(440,h,u)+text(529,h,v);
          if(u===X)art+=dot([440,h-6],'open',15);
          if(v===Y)art+=dot([529,h-6],'open',15);
        });
        return [art+text(350,266,'max')+text(440,266,X)+text(529,266,Y),'顺序 '+order.map(i=>'ABCD'[i]).join('')+'　·　首点 ('+pts[k]+')　·　最大池化 ('+[X,Y]+')',
          '以坐标作共享特征，红点是 D。空心圈标出逐列最大值，聚合向量可以不属于原点集。'];
      }
    },
    ricci:{
      title:'从截面曲率到两次取迹',intro:'在三维正交标架中调节三个坐标平面的截面曲率。先让它们都等于 1，再只改变 K₁₂。',
      controls:[['K₁₂',-2,2,.1,1],['K₁₃',-2,2,.1,1],['K₂₃',-2,2,.1,1]],
      draw(a,b,c){
        const r=[a+b,a+c,b+c];
        let art=text(150,29,'截面曲率')+text(450,29,'Ric(eᵢ, eᵢ)');
        for(const [j,v] of [[a,b,c],r].entries()){
          const x=170+300*j;
          art+=line([x,56],[x,280],'guide');
          v.forEach((n,i)=>{
            const y=93+i*79,end=[x+22*n,y],color=n<0?'hot':'cold';
            art+=text(31+300*j,y+6,j?'e'+'₁₂₃'[i]:['K₁₂','K₁₃','K₂₃'][i])+line([x,y],end,color)+dot(end,color)+text(end[0],y-14,f(n,1));
          });
        }
        return [art,'Ric 对角元 ('+r.map(n=>f(n,1)).join(', ')+')　·　标量曲率 '+f(2*(a+b+c),1),
          'Ric(e₁,e₁) = K₁₂ + K₁₃，其余两项同理。取迹时每个平面被计两次。这里只考察一点，不能据此判定全空间常曲率。'];
      }
    },
    liouville:{
      title:'扩圆与 Cauchy 估计',intro:'固定整函数的全局上界 M，把圆半径 R 扩大。试找一个能把导数上界压到 0.1 以下的半径。',
      controls:[['半径 R',1,64,1,8],['全局上界 M',0,4,.5,2]],play:[0,64],
      draw(r,m){
        const p=u=>[292+4.3*u,251-202*m/u/4],center=[133,151];
        const art=frame(...center,111,111)+dot(center,'guide',103)+dot(center,'open',1.6*r)+dot(center)+
          line(center,[133+1.6*r,151],'hot')+text(133,28,'圆心 a 固定')+text(133,289,'R = '+r)+
          line([292,40],[292,251])+line([292,251],[578,251])+curve(t=>p(1+t*63))+dot(p(r))+
          text(438,27,'导数上界 M / R')+text(297,281,'1')+text(565,281,'64');
        return [art,'R = '+r+'　·　|f′(a)| ≤ '+f(m/r,5)+'（上界约值）',
          '必须对所有圆使用同一个 M。图中只画到 R = 64，证明用的是 R 可任意大。若 f(z) = z，圆心为 0 时 M(R) = R，估计就不会趋零。'];
      }
    },
    reciprocal:{
      title:'多项式的倒数与圆周最小模',intro:'取 P(z) = zⁿ − 1。让圆穿过单位根，观察圆周上 |1/P| 的上界何时失效。',
      controls:[['半径 R',0,2,.01,1.5],['次数 n',1,6,1,3]],
      draw(r,n){
        const s=r**n,min=Math.abs(s-1),a=[140,150],b=[425,150],u=115/Math.max(1,s);
        const art=text(140,24,'z 平面')+frame(...a,119,116)+dot(a,'guide',55)+dot(a,'open',55*r)+
          seq(n,i=>dot([140+55*cos(tau*i/n),150-55*sin(tau*i/n)])).join('')+
          text(425,24,'zⁿ 平面 · 自适应比例')+frame(...b,126,121)+dot(b,'open',s*u)+line([425+u,150],[425+s*u,150],'hot')+
          dot([425+u,150])+dot([425+s*u,150],'cold',3)+text(140,293,'红点为 P 的根')+text(425,293,'到 1 的最短距离 '+f(min));
        return [art,'R = '+r+'　·　'+(min?'圆周最大 |1/P| ≈ '+f(1/min,5):'圆周经过零点，倒数在此未定义'),
          '圆周最小 |P| = |Rⁿ − 1|。大圆外倒数趋零。若假设多项式无根，才可在整个闭圆盘内用连续性和紧致性得到界。'];
      }
    },
    chern:{
      title:'换全纯标架，曲率会变吗',intro:'取线丛度量 h = exp(−a|z|²)，用 exp(bz) 倍的新标架。调节 b，比较两条联络系数曲线。',
      controls:[['换架参数 b',-1,1,.1,.5],['曲率参数 a',-1,1,.1,1],['实轴坐标 x',-1,1,.05,.5]],
      draw(b,a,x){
        const p=(t,c)=>[150+106*t,151-50*(c-a*t)],q=450+106*x;
        return [text(150,24,'θ 的 dz 系数')+frame(150,151,124,108)+line(p(-1,0),p(1,0),'cold')+
          line(p(-1,b),p(1,b),'hot')+dot(p(x,0),'cold',7)+dot(p(x,b),'hot',4)+text(150,292,'蓝为原标架，红为新标架')+
          text(450,24,'F 的 dz ∧ dz̄ 系数')+frame(450,151,124,108)+line([344,151-86*a],[556,151-86*a],'cold')+
          line([q,151],[q,151-86*a],'guide')+dot([q,151-86*a])+text(450,292,'两者都是 '+a),
          'x = '+x+'　·　原系数 '+f(-a*x)+'　·　新系数 '+f(b-a*x)+'　·　曲率系数 '+a,
          '图取 z = x。原联络 θ = −a z̄ dz，换架后加 b dz。因 d(b dz) = 0，曲率 F = dθ 保持不变。'];
      }
    },
    chernnumber:{
      title:'射影直线上的第一 Chern 数',intro:'在 ℂℙ¹ 上扩大坐标圆盘，比较盘内和盘外的 Ricci 积分。改变度量的整体尺度，观察总量。',
      controls:[['圆盘半径 R',0,8,.05,1],['度量倍数 c',.5,3,.5,1]],play:[0,8],
      draw(r,c){
        const mass=t=>2*t*t/(1+t*t),v=mass(r),y=250-98*v,p=t=>[302+t*33,250-98*mass(t)];
        return [text(141,25,'球面上的积分区域')+dot([141,152],'open',98)+
          '<clipPath id="cap"><circle cx="141" cy="152" r="98"/></clipPath><rect clip-path="url(#cap)" class="region" x="42" width="198" y="'+y+'" height="'+(250-y)+'"/>'+
          line([141-98*sqrt(v*(2-v)),y],[141+98*sqrt(v*(2-v)),y],'hot')+text(141,291,'南极对应 z = 0')+
          text(437,25,'盘内 ∫ ρ / (2π)')+line([302,54],[566,54],'dash')+text(284,60,'2')+line([302,54],[302,250])+line([302,250],[566,250])+
          curve(t=>p(t*8))+dot(p(r))+text(302,285,'0')+text(566,285,'8')+text(435,285,'半径 R'),
          'H(0) = '+c+'　·　盘内 '+f(v)+'　·　盘外 '+f(2-v)+'　·　总数 2',
          'H = c/(1+|z|²)²。−i∂∂̄ log H 消去常数项 log c。归一化盘内积分为 2R²/(1+R²)，令 R → ∞ 得切丛的第一 Chern 数 2。'];
      }
    },
    dolbeault:{
      title:'周期边界与 Dolbeault 障碍',intro:'在方环面上解 ∂̄u = (a + cos nx) d z̄。把平均值 a 调到零，看看左右边界能否粘合。',
      controls:[['平均值 a',-1,1,.05,.25],['频率 n',1,5,1,2]],
      draw(a,n){
        const p=x=>[44+512*x/tau,152-106*(2*a*(x-Math.PI)+2*sin(n*x)/n)/8.4];
        const start=p(0),end=p(tau);
        return [text(300,25,'局部解 u(x) = 2a(x − π) + 2 sin(nx)/n')+
          line([44,152],[556,152])+line([44,44],[44,260],'guide')+line([556,44],[556,260],'guide')+
          curve(t=>p(t*tau))+line(start,[556,start[1]],'dash')+line([556,start[1]],end,'hot')+
          dot(start,'cold')+dot(end)+text(44,287,'0')+text(556,287,'2π')+text(300,287,'左右识别，纵轴为 u'),
          '边界跳跃 4πa ≈ '+f(2*tau*a)+'　·　'+(a?'无全局周期解':'可粘合为全局解'),
          'z = x + iy，两个周期都是 2π。任何周期函数的 ∂̄ 导数系数积分都为零，故非零平均值排除所有全局解。a = 0 时图中给出了一个解。'];
      }
    },
    embedding:{
      title:'全纯嵌入与尖点',intro:'同时移动两个参数曲线上的点。令 t = 0，观察哪个映射的微分失去单射性。',
      controls:[['实切片参数 t',-1,1,.01,.5]],
      draw(t){
        let art='';
        for(const j of [0,1]){
          const p=s=>j?[384+122*s*s,153-82*s**3]:[150+103*s,224-128*s*s];
          const [x,y]=p(t),[u,v]=j?[244*t,-246*t*t]:[103,-256*t];
          art+=text(150+300*j,26,j?'G(t) = (t², t³)':'F(t) = (t, t²)')+
            curve(s=>p(2*s-1))+path([[x-.13*u,y-.13*v],[x+.13*u,y+.13*v]],'hot')+dot([x,y])+
            text(150+300*j,292,j?'G′ = ('+f(2*t)+', '+f(3*t*t)+')':'F′ = (1, '+f(2*t)+')');
        }
        return [art,'t = '+t+'　·　F 的复秩 1　·　G 的复秩 '+(t?1:0),
          '映射从 ℂ 到 ℂ²，图只画实切片，红线表示微分方向。F 在像上有连续逆投影。G 虽单射，却在 0 处微分为零，所以不是全纯嵌入。'];
      }
    },
    hodge:{
      title:'Hodge 菱形与分次求和',intro:'取两条紧黎曼曲面的乘积。改变种数，再选择总次数 k，沿高亮行相加得到 Betti 数。',
      controls:[['总次数 k',0,4,1,2],['第一条曲面的种数 g',0,5,1,1],['第二条曲面的种数 h',0,5,1,2]],
      draw(k,g,h){
        // Multiply the Hodge polynomials of two smooth compact curves.
        const coeff=seq(3,()=>[0,0,0]);
        for(const i of [0,1])for(const j of [0,1])for(const u of [0,1])for(const v of [0,1])
          coeff[i+u][j+v]+=(i===j?1:g)*(u===v?1:h);
        let art='',row=[];
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){
          const x=300+96*(i-j),y=32+53*(i+j),val=coeff[i][j];
          if(i+j===k){art+=dot([x,y],'open',25);row.push(val)}
          art+=text(x,y+6,val);
        }
        return [art+text(103,41,'左下 q 增大')+text(495,41,'右下 p 增大')+text(300,298,'同一行左右对称'),
          'k = '+k+'　·　b'+ '₀₁₂₃₄'[k]+' = '+row.join(' + ')+' = '+row.reduce((a,b)=>a+b),
          '单条曲面的四个 Hodge 数为 1、g、g、1。乘积按双次数卷积。紧 Kähler 情形下，p + q = k 的各项直和给出第 k 次复 de Rham 上同调。'];
      }
    },
    harmonic:{
      title:'平坦环面上的调和模态',intro:'在边长 2π 的平坦方环面上考察 exp(i(mx + ny))。同时把两个频率调到零，观察调和分量。',
      controls:[['横频率 m',0,4,1,2],['纵频率 n',0,4,1,1]],
      draw(m,n){
        const d=m*m+n*n;
        let art=text(154,27,'模态的实部')+text(443,27,'Laplacian 特征值');
        for(let i=0;i<25;i++)for(let j=0;j<25;j++){
          const v=cos(tau*(i*m+j*n)/24);
          art+=dot([46+9*i,256-9*j],v>0?'cold':'hot',.12+2.8*Math.abs(v));
        }
        for(const [i,v] of [d,d/2].entries()){
          const y=108+95*i;
          art+=line([340,y],[560,y])+line([340,y],[340+6.8*v,y],i?'hot':'cold')+dot([340+6.8*v,y],i?'hot':'cold')+text(445,y-22,(i?'Δ∂̄':'Δd')+'　'+v);
        }
        return [art+text(154,292,'蓝正 · 红负 · 对边识别'),'λd = '+d+'　·　λ∂̄ = '+d/2+'　·　'+(d?'非调和':'常数调和模态'),
          '标准欧氏度量下 Δd = −∂ₓ² − ∂ᵧ²，Kähler 恒等式给出 Δd = 2Δ∂̄。图中只取函数，点的大小表示实部的绝对值。'];
      }
    },
    cochain:{
      title:'李括号如何改变上同调',intro:'固定三维实向量空间，只让 [X,Y] = λZ 非零或退化。观察平凡实系数复形中哪些维数改变。',
      controls:[['括号系数 λ',-2,2,.1,1],['Z 对偶分量 c',-2,2,.1,1]],
      draw(l,c){
        const rank=l===0?0:1,b=3-rank;
        let art=text(300,27,'Chevalley–Eilenberg 复形');
        for(let i=0;i<4;i++){
          const x=75+150*i;
          art+=text(x,75,'C'+'⁰¹²³'[i]);
          if(i<3)art+=line([x+28,124],[x+122,124],i===1&&rank?'hot':'guide')+text(x+75,108,'秩 '+(i===1?rank:0));
          const dim=i===0||i===3?1:3;
          for(let j=0;j<dim;j++)art+=dot([x,124+j*31],j===0&&dim===3&&rank?'hot':'cold',8);
          art+=text(x,250,'dim H'+'⁰¹²³'[i]+' = '+(dim===3?b:1));
        }
        return [art+text(300,292,'红点对应 Z* 和 X* ∧ Y*'),
          'λ = '+l+'　·　d(cZ*)(X,Y) = '+f(-l*c)+'　·　上同调维数 (1, '+b+', '+b+', 1)',
          'Z 为中心元。dα(X,Y) = −α([X,Y])，故 dZ* = −λ X* ∧ Y*，其余基一形式和所有二形式均闭。c 改变选取的上链，λ 才决定微分的秩。'];
      }
    },
    haar:{
      title:'用 Haar 平均得到不变内积',intro:'让单位向量绕圆转动。比较原二次型、等距取样的均值与 SO(2) 上的连续平均。',
      controls:[['方向角 θ (°)',0,360,1,30],['等距样本数 N',1,12,1,4],['横向权重 a',1,5,.25,4]],play:[0,360],
      draw(t,n,a){
        const s=t*tau/360,Q=u=>1+(a-1)*cos(u)**2,mean=(a+1)/2;
        const points=seq(n,i=>s+i*tau/n),avg=points.reduce((v,u)=>v+Q(u)/n,0);
        let art=text(144,24,'取样方向')+frame(144,154,120,114)+dot([144,154],'guide',99);
        points.forEach((u,i)=>{
          const p=[144+99*cos(u),154-99*sin(u)];
          art+=line([144,154],p,i?'cold':'hot')+dot(p,i?'cold':'hot');
        });
        art+=text(442,24,'Q(v) = ax² + y²');
        [Q(s),avg,mean].forEach((v,i)=>{
          const y=93+i*84;
          art+=text(440,y-15,['原值','离散均值','Haar 均值'][i]+'　'+f(v))+line([328,y],[548,y])+dot([328+44*v,y],i?'cold':'hot');
        });
        return [art,'θ = '+t+'°　·　离散均值 '+f(avg)+'　·　连续平均 '+f(mean),
          'sin² 和 cos² 在整圈上的平均都是 1/2，故平均矩阵为 (a+1)I/2。这个二次型用 N ≥ 3 的等距方向就能精确求平均。'];
      }
    },
    spin:{
      title:'SU(2) 到 SO(3) 的双覆盖',intro:'绕固定轴旋转。让角度停在 360° 和 720°，比较旋转和从单位元出发的提升。',
      controls:[['转角 θ (°)',0,720,1,360]],play:[0,720],
      draw(t){
        let art='';
        for(const [x,k] of [[150,1],[450,2]]){
          const u=t*tau/(360*k),p=a=>[x+96*cos(a),151-96*sin(a)];
          art+=frame(x,151,116,110)+text(x,26,k===1?'SO(3) · 赤道向量':'SU(2) · 首个对角元')+
            dot([x,151],'guide',96)+curve(a=>p(a*u))+line([x,151],p(u),'hot')+dot(p(u))+
            text(x,290,k===1?'转角 '+t+'°':'相位 '+t/2+'°');
          if(k===2)art+=dot(p(u+Math.PI),'open',7);
        }
        return [art,'θ = '+t+'°　·　旋转'+(t%360?'未复位':'复位')+'　·　提升'+(t%720===0?'到 I':t===360?'到 −I':'未到 ±I'),
          '取 U = diag(exp(iθ/2), exp(−iθ/2))。共轭作用把非对角复坐标乘以 exp(iθ)。右图空心点对应 −U，与 U 给出同一旋转。'];
      }
    }
  };
  if(typeof module!=='undefined')module.exports=labs;
  else window.studioModels=labs;
})();
