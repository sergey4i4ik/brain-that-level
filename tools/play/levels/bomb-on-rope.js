T.wait(.6);T.take();T.go(-3.8);T.jump(1);T.log('rope');const r=T.rope();
T.until(()=>{T.move(r.spin>0?1:-1);return r.angle>.6&&r.spin>.1},900,'swing');T.sp();T.log('let go of the bomb '+r.angle.toFixed(2));T.move(0);T.until(()=>T.S().cracked[0].broken,720,'boom');T.wait(.3);T.shot('bomb-on-rope-1');
T.swing(1,.3,.3);T.land(1);T.log('land');T.go(3.7);T.wait(.3);T.runjump(1,4.35);T.finish();
