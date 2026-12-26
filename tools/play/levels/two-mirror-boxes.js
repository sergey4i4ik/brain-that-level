T.go(-3.2);T.jump(1,-1.4);T.go(-1.3);T.until(q=>q.g);T.log('over the lower box');T.move(-1);T.until(()=>T.box(0).x<-3.45,900);T.move(0);T.wait(.3);T.log('step '+T.box(0).x.toFixed(2));T.shot('two-mirror-boxes-1');
const up=()=>{T.jump(-1,T.box(0).x);T.log('on it')};
const lever=()=>{T.jump(-1,-4.7);T.log('higher');T.jump(-1,-6.1);T.move(-1);T.until(()=>T.S().switchers[0].isOn,200,'lever');T.move(0);T.wait(.4);T.log('lever')};
const drop=()=>{T.move(1);T.until(()=>T.S().receivers[1].done,900);T.until(()=>T.box(1).b<-.8,900);T.log('dropped '+T.box(1).x.toFixed(2));T.until(()=>T.box(1).x>2.95,1500);T.wait(.5);T.log('at the laser '+T.box(1).x.toFixed(2))};
up();lever();T.go(-5.75);T.jump(1,-4.7);T.runjump(1,-4.25);T.log('plank');drop();T.until(()=>T.S().receivers[0].done,200,'eye1');T.wait(.6);T.shot('two-mirror-boxes-4');T.go(2.2);T.jump(1,3.0);T.jump(1);T.runjump(1,4.6);T.finish();
