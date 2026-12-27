const S=()=>T.S(),X=i=>+T.box(i).x.toFixed(2),all=m=>T.log(m+' ['+[0,1,2,3,4].map(i=>X(i)+'/'+T.box(i).b.toFixed(1)).join(' ')+']');
const face=(d,s)=>{T.move(d);T.step(s);T.move(0);T.step(3)};
const port=(d,x)=>{T.move(d);T.until(q=>Math.abs(q.x-x)>5,900,'teleport');T.move(0);T.until(q=>q.g,200)};
// Pushes box i off an edge and stops before it himself.
const off=(i,d,edge)=>{let m;for(let k=0;k<600&&T.box(i).b>-1;k++){const q=T.pos();const n=(edge-q.x)*d>.06&&T.box(i).b>-.5+q.f?d:0;if(n!==m)T.move(m=n);T.step()}T.move(0);if(T.box(i).b>-1)throw 'stuck '+i+' '+T.str()};
// To the lever that turns the boxes over, and back: in the first room they fall onto the steps.
T.wait(.3);T.move(1);T.until(q=>q.x>10,900,'room 2');T.go(27.0);T.move(1);T.until(()=>T.box(0).b<2,300,'lever');T.move(0);all('turned');
T.move(-1);T.until(q=>q.x<10,1200,'room 1');T.move(0);T.step(10);all('back');
// The box on the floor comes along; the others are pushed off on the way up.
T.go(X(0)+.45);T.sp();T.log('has0 '+!!S().crates[0].holder);
T.shot('b1');T.go(-5.6);T.jump(1,-4.5);T.log('step 1');T.move(1);T.until(q=>q.x>-3.83);T.jump(1);all('step 2');
off(4,1,-1.55);all('4 down');
T.move(1);T.until(q=>q.x>-1.6);T.jump(1,-.3);all('long plank');T.shot('b2');
off(3,1,2.6);off(1,1,2.6);all('1, 3 down');T.shot('b3');
T.go(2.5);T.jump(1,4.2);all('top shelf');T.shot('b4');
T.jump(1,5.2);T.go(5.7);T.until(q=>q.g&&q.f<1.8,200);all('over it');off(2,-1,3.95);all('all down');T.shot('b6');
T.move(-1);T.until(q=>q.f<0,300);T.move(0);T.until(q=>q.g,200);all('floor');
// One by one into the second room, the farthest place first. The places matter to 0.05: the other boy has to get along the boxes.
const carry=(place)=>{T.log('in hands '+S().crates.findIndex(c=>c.holder));T.move(Math.sign(2.22-T.pos().x)||1);T.until(q=>q.x>10,900,'room 2');T.go(place);T.sp();T.step(6);all('placed '+place)};
const back=()=>{T.move(-1);T.until(q=>q.x<10,1200,'room 1');T.move(0);T.step(8)};
const take=i=>{const d=Math.sign(X(i)-T.pos().x);T.move(d);T.until(()=>S().crates[i].isNear(S().boys[0])&&Math.abs(X(i)-T.pos().x)<.62,900,'box '+i);T.move(0);T.step(4);T.sp();if(!S().crates[i].holder)all('took another');
// He has to step off the teleport before it takes him again.
if(T.pos().f>-2.45&&T.pos().x<3)T.go(T.pos().x+.45)};
carry(25.479);back();take(1);carry(24.205);back();take(2);carry(21.99);back();take(3);carry(20.882);back();take(4);carry(18.075);T.shot('b7');
// Over the boxes to the levers.
T.move(1);for(let k=0;k<2400&&T.pos().x<27.3;k++){const q=T.pos();if(q.g&&[0,1,2,3,4].some(i=>{const b=T.box(i),e=b.x-q.x;return e>0&&e<.75&&b.t>q.f+.3}))S().run.press('J');T.step();if(S().dying)throw 'DEAD'}T.move(0);all('at the levers');T.shot('b8');
T.move(1);T.until(()=>T.box(4).b>-2.3,300,'boxes up');T.move(0);T.go(26.6);T.wait(.4);all('up');T.shot('b9');
T.jump(1,27.65);T.move(1);T.until(()=>S().switchers[0].isOn,200,'top lever');T.move(0);T.log('he goes');
let far=0;for(let i=0;i<1800;i++){T.step();if(S().finished)throw 'FIN';const x=(S().boys[1].body.position.x-1127)/146.34;far=Math.max(far,x);if(S().dying)throw 'HE DIED at '+x.toFixed(2)+' far '+far.toFixed(2)}
all('stuck at '+far.toFixed(2));T.shot('b10');
