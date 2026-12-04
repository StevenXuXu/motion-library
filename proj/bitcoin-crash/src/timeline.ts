import timing from './data/timing.json';
export const FPS=timing.fps;
export const TOTAL=timing.total;
export const SHOTS=timing.shots;
export const VOICE=timing.voice;
export const CAPTIONS=timing.captions;
export const shot=(id:string)=>SHOTS.find(s=>s.id===id)!;
export const voiceOffset=(id:string,index=0)=>VOICE.filter(v=>v.from>=shot(id).from&&v.from<shot(id).from+shot(id).duration)[index]?.from-shot(id).from;
