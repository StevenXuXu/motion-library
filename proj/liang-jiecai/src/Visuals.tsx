import {
  AbsoluteFill,
  Easing,
  Img,
  Interactive,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {chapters} from './timeline';

export const ink = '#111820';
const surface = '#19242d';
const ivory = '#f4f0e9';
const accent = '#e4b688';
const soft = '#aebbc4';
const line = '#3c4a54';
const paper = '#ede7dc';
const darkInk = '#242721';
const paperAccent = '#795438';

export const sans = '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
const serif = '"Songti SC", "Noto Serif CJK SC", "STSong", serif';
const eased = Easing.bezier(0.2, 0.75, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const landscapePhoto = {top: 171, height: 506, inset: 120, left: 900};

export const useLandscape = () => {
  const {width, height} = useVideoConfig();
  return width > height;
};

const Label = ({children, light = false}: {children: string; light?: boolean}) => (
  <div style={{fontSize: 33, fontWeight: 550, letterSpacing: 3, color: light ? paperAccent : accent}}>
    {children}
  </div>
);

const Heading = ({children, size = 108}: {children: string; size?: number}) => (
  <Interactive.Div
    name="主标题"
    style={{fontSize: size, lineHeight: 1.14, fontWeight: 760, letterSpacing: -3, whiteSpace: 'pre-line'}}
  >
    {children}
  </Interactive.Div>
);

const PhotoWindow = ({
  photo, caption, top, height, inset = 82, left = inset, position = 'center', fullBleed = false,
}: {
  photo: string;
  caption: string;
  top: number;
  height: number;
  inset?: number;
  left?: number;
  position?: string;
  fullBleed?: boolean;
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 155], [1, 1.045], {...clamp, easing: Easing.out(Easing.cubic)});

  return (
    <div style={{position: 'absolute', top, left, right: inset}}>
      <div style={{position: 'relative', overflow: 'hidden', height, backgroundColor: surface}}>
        <Img src={staticFile(`footage/${photo}.jpg`)} style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: position,
          scale: String(zoom),
          filter: 'saturate(0.62) brightness(0.85)',
        }} />
        {fullBleed && <AbsoluteFill style={{
          background: 'linear-gradient(180deg,#111820 0%,transparent 19%,transparent 78%,#111820 100%)',
        }} />}
      </div>
      <div style={{
        position: 'absolute',
        bottom: fullBleed ? 12 : -48,
        left: fullBleed ? 82 : 0,
        color: soft,
        fontSize: 28,
        letterSpacing: 1,
      }}>{caption} · 资料图</div>
    </div>
  );
};

const openingPhotos = [
  {photo: 'brooklyn-bridge', caption: '纽约布鲁克林大桥', position: 'center 43%'},
  {photo: 'fort-hamilton-d-train', caption: '纽约地铁 D 线', position: '44% center'},
  {photo: 'fort-hamilton-vertical', caption: '汉密尔顿堡公园大道站周边', position: 'center 57%'},
];

export const Opening = ({title = '梁杰财纽约\n地铁遇害案'}: {title?: string}) => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: ivory, fontFamily: sans}}>
      {openingPhotos.map((photo, index) => {
        const start = Math.round(chapters[0].duration * index / openingPhotos.length);
        const end = Math.round(chapters[0].duration * (index + 1) / openingPhotos.length);
        return (
          <Sequence name={photo.caption} key={photo.photo} from={start} durationInFrames={end - start} layout="none">
            <PhotoWindow {...photo} {...(landscape ? landscapePhoto : {fullBleed: true, top: 690, height: 638, inset: 0})} />
          </Sequence>
        );
      })}
      <div style={landscape ? {position: 'absolute', top: 259, left: 120, width: 700} : {position: 'absolute', top: 192, left: 82, right: 82}}>
        <Label>2026.11.25　纽约 · 布鲁克林</Label>
        <div style={{
          marginTop: landscape ? 32 : 67,
          opacity: interpolate(frame, [0, 21], [0.48, 1], {...clamp, easing: eased}),
          translate: `0 ${interpolate(frame, [0, 23], [22, 0], {...clamp, easing: eased})}px`,
        }}>
          <Heading size={landscape ? 107 : 115}>{title}</Heading>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Incident = ({title = '从车厢到站台'}: {title?: string}) => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();
  const photoLayout = landscape ? landscapePhoto : {top: 753, height: 472};
  const platformCut = chapters[1].cues[1].start + 105;
  const platform = interpolate(frame, [platformCut - 15, platformCut + 14], [0, 1], {
    ...clamp,
    easing: eased,
  });

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: ivory, fontFamily: sans}}>
      <Sequence name="D 线车厢资料图" from={0} durationInFrames={platformCut} layout="none">
        <PhotoWindow photo="d-train-interior" caption="D 线车厢" {...photoLayout} />
      </Sequence>
      <Sequence name="站点资料图" from={platformCut} durationInFrames={chapters[1].duration - platformCut} layout="none">
        <PhotoWindow photo="fort-hamilton-view" caption="汉密尔顿堡公园大道站" {...photoLayout} />
      </Sequence>
      <div style={landscape ? {position: 'absolute', top: 276, left: 120, width: 700} : {position: 'absolute', top: 192, left: 82, right: 82}}>
        <Label>11.25　地铁 D 线</Label>
        <div style={{marginTop: landscape ? 34 : 63}}><Heading size={landscape ? 102 : 108}>{title}</Heading></div>
        <div style={{marginTop: landscape ? 53 : 76, display: 'flex', alignItems: 'center', gap: 30, fontSize: 40, fontWeight: 650}}>
          <span style={{color: accent, opacity: 1 - platform * 0.3}}>车厢</span>
          <div style={{height: 2, flex: 1, backgroundColor: line}}>
            <div style={{height: 2, width: `${100 * platform}%`, backgroundColor: accent}} />
          </div>
          <span style={{color: platform > 0.66 ? accent : soft}}>站台</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const milestones = [
  {date: '11.25', text: '地铁遇袭'},
  {date: '12.04', text: '伤重不治'},
  {date: '12.05', text: '法医认定他杀'},
];

const LandscapeTimeline = ({camera, push}: {camera: number; push: number}) => (
  <div style={{position: 'absolute', left: 120, right: 120, top: 311}}>
    <div style={{position: 'absolute', left: '16.667%', right: '16.667%', top: 230, height: 2, backgroundColor: line}}>
      <div style={{width: `${camera * 50}%`, height: 2, backgroundColor: accent}} />
      <div style={{
        position: 'absolute', left: `${camera * 50}%`, top: 1, width: 24, height: 24,
        translate: '-50% -50%', borderRadius: '50%', backgroundColor: accent,
      }} />
    </div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)'}}>
      {milestones.map(({date, text}, index) => {
        const focus = Math.max(0, 1 - Math.abs(index - camera));
        return (
          <div key={date} style={{position: 'relative', textAlign: 'center'}}>
            <div style={{
              fontSize: 140, lineHeight: '185px', fontWeight: 600, letterSpacing: -8,
              fontVariantNumeric: 'tabular-nums', opacity: 0.4 + 0.6 * focus,
              scale: String(0.87 + (push - 0.87) * focus),
            }}>{date}</div>
            <div style={{
              position: 'absolute', left: '50%', top: 231, translate: '-50% -50%',
              width: 10, height: 10, borderRadius: '50%', backgroundColor: camera >= index ? accent : soft,
            }} />
            <div style={{marginTop: 90, fontSize: 48, fontWeight: 650, opacity: 0.52 + 0.48 * focus}}>{text}</div>
          </div>
        );
      })}
    </div>
  </div>
);

export const DateTravel = () => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();
  const second = chapters[2].cues[1].start;
  const firstLeg = interpolate(frame, [58, 135], [0, 1], clamp);
  const secondLeg = interpolate(frame, [second + 28, second + 125], [0, 1], clamp);
  const easeTravel = (phase: number) => interpolate(phase, [0, 0.15, 0.88, 1], [0, 0.055, 0.9, 1], {
    easing: Easing.inOut(Easing.quad),
  });
  const camera = easeTravel(firstLeg) + easeTravel(secondLeg);
  const push = interpolate(frame, [second + 125, second + 135], [1, 1.075], {...clamp, easing: Easing.out(Easing.cubic)});

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: ivory, fontFamily: sans, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: landscape ? 142 : 192, left: landscape ? 120 : 82}}><Label>死亡与法医鉴定</Label></div>
      {landscape ? <LandscapeTimeline camera={camera} push={push} /> : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 460, height: 700, scale: String(push), transformOrigin: '50% 62%'}}>
          <div style={{position: 'absolute', left: 540, translate: `${-camera * 760}px 0px`}}>
            <div style={{position: 'absolute', top: 386, left: -540, width: 2600, height: 2, backgroundColor: line}} />
            {Array.from({length: 25}, (_, index) => (
              <div key={index} style={{position: 'absolute', left: (index - 4) * 98, top: 381, width: 2, height: 12, backgroundColor: line}} />
            ))}
            {milestones.map((point, index) => {
              const focus = Math.max(0, 1 - Math.abs(index - camera) * 1.16);
              return (
                <div key={point.date} style={{
                  position: 'absolute', width: 640, left: index * 760 - 320, textAlign: 'center',
                  opacity: 0.16 + 0.84 * focus, translate: `0 ${18 - 18 * focus}px`,
                }}>
                  <div style={{fontSize: 185, fontWeight: 600, letterSpacing: -12, fontVariantNumeric: 'tabular-nums'}}>
                    {point.date}
                  </div>
                  <div style={{marginTop: 37, fontSize: 56, fontWeight: 650}}>{point.text}</div>
                  <div style={{position: 'absolute', top: 377, left: 310, width: 20, height: 20, borderRadius: '50%', backgroundColor: accent}} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const charges = [
  {age: '17 岁', charge: '被控谋杀'},
  {age: '13 岁', charge: '被控二级谋杀'},
  {age: '15 岁', charge: '被控袭击未遂等'},
];

export const Charges = ({title = '两名少年\n被控谋杀'}: {title?: string}) => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();
  const cues = chapters[3].cues;

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: ivory, fontFamily: sans}}>
      <div style={{position: 'absolute', top: landscape ? 248 : 192, left: landscape ? 120 : 82, right: landscape ? 120 : 82}}>
        <div style={landscape ? {width: 700} : {display: 'contents'}}>
          <Label>12.07　司法进展</Label>
          <div style={{marginTop: landscape ? 37 : 58, marginBottom: landscape ? 0 : 82}}><Heading size={102}>{title}</Heading></div>
        </div>
        <div style={landscape ? {position: 'absolute', left: 780, right: 0, top: -16} : {display: 'contents'}}>
          {charges.map(({age, charge}, index) => {
            const progress = interpolate(frame, [cues[index].start, cues[index].start + 22], [0, 1], {...clamp, easing: eased});
            return (
              <div key={age} style={{
                borderTop: `1px solid ${line}`, display: 'flex', alignItems: 'center', gap: 46, height: landscape ? 112 : 142,
                opacity: progress, translate: `0 ${(1 - progress) * 14}px`,
              }}>
                <div style={{fontSize: 46, width: 166, color: accent, fontWeight: 600}}>{age}</div>
                <div style={{fontSize: 50, fontWeight: 580}}>{charge}</div>
              </div>
            );
          })}
          <div style={{
            marginTop: 27, color: soft, fontSize: 35,
            opacity: interpolate(frame, [cues[3].start, cues[3].start + 17], [0, 1], clamp),
          }}>截至 12 月 9 日，尚无判决</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Inquiry = ({title = '袭击动机\n仍在调查'}: {title?: string}) => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();
  const portions = title.split('\n');
  const underline = interpolate(frame, [16, 34], [0, 1], {...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1)});

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(${landscape ? '1250px 670px' : '900px 810px'} at 50% 36%, #f4eee2, ${paper} 100%)`,
      color: darkInk,
      fontFamily: sans,
    }}>
      <div style={{position: 'absolute', top: landscape ? 142 : 192, left: landscape ? 120 : 82}}><Label light>截至 12.09　调查进展</Label></div>
      <div style={{position: 'absolute', top: landscape ? 351 : 493, left: landscape ? 120 : 82, right: landscape ? 120 : 82}}>
        <div style={landscape ? {display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 42} : {display: 'contents'}}>
          {portions.map((part, index) => {
            const delay = 4 + index * 4;
            const progress = interpolate(frame, [delay, delay + 9], [0, 1], {...clamp, easing: eased});
            return (
              <div key={index} style={{
                opacity: progress, scale: String(1.28 - 0.28 * progress), transformOrigin: '0% 52%',
                filter: `blur(${(1 - progress) * 7}px)`,
                fontFamily: serif, fontWeight: 750, fontSize: 144, lineHeight: 1.18,
                color: index === portions.length - 1 ? paperAccent : darkInk,
              }}>{part}</div>
            );
          })}
        </div>
        <div style={{
          marginTop: 42, width: 175, height: 5, backgroundColor: paperAccent,
          marginInline: landscape ? 'auto' : undefined,
          scale: `${underline} 1`, transformOrigin: 'left center',
        }} />
      </div>
    </AbsoluteFill>
  );
};

const followUp = [
  {date: '12.05', title: '游行悼念梁杰财'},
  {date: '截至 12.09 核对', title: '超 900 万美元', detail: '家属发起的 GoFundMe 募款'},
  {date: '12.07', title: '特朗普\n谴责袭击', detail: '称年纪最小的涉案少年\n应付出更大代价'},
  {date: '12.06　纽约市长声明', title: '同意为家属\n发放签证'},
  {date: '12.08', title: '地铁巡逻范围扩大', detail: '国民警卫队新增覆盖 35 站'},
  {date: '12.08', title: '中国侨联\n慰问家属'},
  {date: '预计 12.14', title: '17 岁被告\n再度提讯'},
];

export const FollowUp = () => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();
  const cues = chapters[5].cues;
  const index = cues.reduce((current, cue, candidate) => cue.start <= frame ? candidate : current, 0);
  const point = followUp[index];
  const progress = interpolate(frame - cues[index].start, [0, 18], [0.54, 1], {...clamp, easing: eased});
  const hasPhoto = index === 0 || index === 2;
  const textLayout = landscape ? {
    top: 229, bottom: 304, left: 120, right: hasPhoto ? 1100 : 120,
    display: 'flex', flexDirection: 'column' as const, justifyContent: 'center',
    textAlign: hasPhoto ? 'left' as const : 'center' as const,
  } : {top: index === 0 ? 443 : 499, left: 82, right: index === 2 ? 507 : 82};

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: ivory, fontFamily: sans}}>
      <div style={{position: 'absolute', top: landscape ? 142 : 192, left: landscape ? 120 : 82}}><Label>社会回应与后续</Label></div>
      {index === 0 && (
        <PhotoWindow photo="brooklyn-bridge" caption="纽约布鲁克林大桥" {...(landscape ? landscapePhoto : {top: 781, height: 427})} />
      )}
      {index === 2 && (
        <div style={landscape ? {position: 'absolute', left: 1130, width: 432, top: 144} : {position: 'absolute', left: 590, right: 82, top: 458}}>
          <Img src={staticFile('footage/trump-portrait.jpg')} style={{
            width: '100%', height: landscape ? 540 : 573, objectFit: 'cover', objectPosition: 'center 22%',
            filter: 'saturate(0.56) brightness(0.87)',
          }} />
          <div style={{fontSize: 27, color: soft, marginTop: 12}}>白宫官方肖像 · 资料图</div>
        </div>
      )}
      <div style={{position: 'absolute', ...textLayout, opacity: progress}}>
        <div style={{fontSize: landscape ? 38 : 46, color: accent, fontWeight: 650, marginBottom: landscape ? 31 : 48}}>{point.date}</div>
        <Heading size={index === 2 || (landscape && hasPhoto) ? 103 : 116}>
          {landscape && !hasPhoto ? point.title.replaceAll('\n', '') : point.title}
        </Heading>
        {point.detail && <div style={{
          marginTop: landscape ? 37 : 61, color: soft, fontSize: index === 2 ? 40 : 48, lineHeight: 1.49, whiteSpace: 'pre-line',
        }}>{point.detail}</div>}
      </div>
    </AbsoluteFill>
  );
};

export const Credits = () => {
  const frame = useCurrentFrame();
  const landscape = useLandscape();

  return (
    <AbsoluteFill style={{backgroundColor: ink, color: ivory, fontFamily: sans, justifyContent: 'center', padding: landscape ? 120 : 82}}>
      <div style={{
        opacity: interpolate(frame, [0, 13], [0.38, 1], {...clamp, easing: eased}),
        translate: landscape ? '0 -88px' : undefined,
      }}>
        <Label>资料截至 2026 年 12 月 9 日</Label>
        <div style={{fontSize: 88, fontWeight: 750, margin: '40px 0 59px'}}>主要信源</div>
        <div style={landscape ? {display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center'} : {display: 'contents'}}>
          <div style={{fontSize: 39, lineHeight: 1.73}}>布鲁克林地区检方 · 美联社 · ABC7<br />GoFundMe · 《时代》 · 纽约市长办公室</div>
          {!landscape && <div style={{height: 1, backgroundColor: line, margin: '65px 0 37px'}} />}
          <div style={{
            color: soft, fontSize: landscape ? 34 : 30, lineHeight: 1.52,
            borderLeft: landscape ? `1px solid ${line}` : undefined, paddingLeft: landscape ? 60 : undefined,
          }}>资料图 · Kidfly182 / CC BY 4.0<br />Pierre Blaché / CC0 · Daniel Torok / 白宫</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
