const X=()=>(T.S().decks[0].image.x-1127)/146.34;const stay=n=>{for(let i=0;i<n;i++){const e=X()-T.pos().x;T.move(Math.abs(e)<.06?0:Math.sign(e));T.step();if(!T.S().boy.alive)throw 'DEAD riding '+T.str()}T.move(0)};
const hop=x=>{T.until(q=>q.x>=x,2000,'to'+x);T.move(1);T.step();T.S();T.H().jump();T.step(6);T.until(q=>q.g,200,'land');T.log('hop')};
T.go(-6.02);let l=X();for(let i=0;i<3000;i++){T.step();const d=X();if(d<l&&d<-4.1)break;l=d}
T.move(1);T.H().jump();T.step(6);T.until(q=>q.g,200,'board');stay(80);hop(-1.5);hop(-.1);stay(60);hop(5.1);hop(6.5);hop(8.55);stay(60);hop(13.9);hop(15.3);
T.move(1);T.until(()=>T.S().switchers[0].isOn,400,'lever');T.move(-1);T.until(q=>q.f<-2.2,300,'down');T.finish();
