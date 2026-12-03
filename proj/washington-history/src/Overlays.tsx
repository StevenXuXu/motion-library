import {AbsoluteFill, Interactive, useCurrentFrame, useVideoConfig} from 'remotion';
import {PortraitHistoryCardInner} from './PortraitOverlays';
import {cameraPose, clamp, fade, projectedLandmark} from './geography';
import {arrivalRippleProgress, outroPinProgress, sampleMusic} from './music';
import {LANDMARKS, SHOTS, TOTAL_FRAMES} from './timeline';

const INK = '#263e3c';
const GOLD = '#a77b42';
const SERIF = '"Songti SC", "Noto Serif CJK SC", "STSong", Georgia, serif';
const SANS = '"PingFang SC", "Microsoft YaHei", sans-serif';

export const IntroTitle = ({
  title = '一座首都的记忆',
  duration = 180,
}: {
  title?: string;
  duration?: number;
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{opacity: fade(frame, duration, 30, 30), pointerEvents: 'none'}}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 140,
          bottom: 200,
          width: 1120,
          background:
            'linear-gradient(90deg,rgba(238,233,221,.95),rgba(238,233,221,.7) 60%,transparent)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 254,
          color: INK,
          translate: `0 ${(1 - clamp(frame / 48)) * 20}px`,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: 23,
            letterSpacing: 8,
            color: GOLD,
            marginBottom: 24,
          }}
        >
          A JOURNEY THROUGH HISTORY
        </div>
        <div
          style={{
            fontFamily: 'Georgia,serif',
            fontSize: 116,
            lineHeight: 0.94,
            letterSpacing: -5,
          }}
        >
          Washington<span style={{color: GOLD}}>.</span>
        </div>
        <Interactive.Div
          name="Opening title"
          style={{
            fontFamily: SERIF,
            fontSize: 70,
            letterSpacing: 8,
            marginTop: 28,
          }}
        >
          {title}
        </Interactive.Div>
        <div
          style={{
            width: 72,
            height: 2,
            background: GOLD,
            marginTop: 36,
            marginBottom: 24,
          }}
        />
        <div
          style={{
            fontFamily: SANS,
            fontSize: 28,
            letterSpacing: 3,
            color: '#63716b',
          }}
        >
          四座地标，一段跨越世纪的旅程。
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 100,
          bottom: 225,
          fontFamily: 'Georgia,serif',
          fontStyle: 'italic',
          fontSize: 25,
          color: '#586f69',
        }}
      >
        The National Mall & beyond
      </div>
    </AbsoluteFill>
  );
};

export type HistoryProps = {
  title: string;
  english: string;
  year: string;
  event: string;
  line1: string;
  line2: string;
  secondary: string;
  source: string;
  number: string;
  duration: number;
};
const HistoryCardInner = ({
  title,
  english,
  year,
  event,
  line1,
  line2,
  secondary,
  source,
  number,
  duration,
}: HistoryProps) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  if (height > width) return <PortraitHistoryCardInner title={title} english={english} year={year} event={event} line1={line1} line2={line2} secondary={secondary} source={source} number={number} duration={duration} />;
  return (
    <div
      style={{
        position: 'absolute',
        left: 1265,
        top: 190,
        width: 550,
        height: 700,
        color: INK,
        opacity: fade(frame, duration, 24, 22),
        translate: `${(1 - clamp(frame / 28)) * 26}px 0`,
        fontFamily: SANS,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-40px -30px -20px -45px',
          background: 'rgba(245,242,233,.93)',
          borderLeft: '1px solid rgba(167,123,66,.3)',
          boxShadow: '-30px 0 90px rgba(238,233,221,.65)',
        }}
      />
      <div style={{position: 'relative', height: 700}}>
        <div
          style={{
            position: 'absolute',
            top: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 20,
            letterSpacing: 3,
            color: GOLD,
          }}
        >
          <span
            style={{
              border: `1px solid ${GOLD}`,
              padding: '7px 8px',
              fontSize: 19,
            }}
          >
            {number}
          </span>{' '}
          HISTORIC LANDMARK
        </div>
        <div
          style={{
            position: 'absolute',
            top: 64,
            fontFamily: SERIF,
            fontSize: 62,
            lineHeight: 1.2,
            letterSpacing: 3,
          }}
        >
          {title}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 151,
            fontFamily: 'Georgia,serif',
            fontSize: 21,
            letterSpacing: 2.2,
            color: '#6f7970',
          }}
        >
          {english}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 207,
            display: 'flex',
            alignItems: 'baseline',
            gap: 21,
          }}
        >
          <span
            style={{
              fontFamily: 'Georgia,serif',
              fontSize: 100,
              lineHeight: 1,
              color: GOLD,
              letterSpacing: -3,
            }}
          >
            {year}
          </span>
          <span style={{fontSize: 20, color: '#798278'}}>历史坐标</span>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 326,
            fontFamily: SERIF,
            fontSize: 32,
            letterSpacing: 1,
          }}
        >
          {event}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 384,
            height: 1,
            background: '#cfc5ae',
            width: Math.round(550 * (1 - Math.pow(1 - clamp(frame / 28), 3))),
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 408,
            fontSize: 42,
            lineHeight: 1.3,
            width: 550,
            color: '#485c55',
          }}
        >
          {line1}
          <div style={{marginTop: 14}}>{line2}</div>
        </div>
        <div
          style={{
            position: 'absolute',
            top: 646,
            fontSize: 23,
            letterSpacing: 2,
            color: GOLD,
          }}
        >
          {secondary}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 690,
            fontSize: 13,
            letterSpacing: 1.2,
            color: '#879085',
          }}
        >
          {source}
        </div>
      </div>
    </div>
  );
};
export const HistoryCard = Interactive.create({
  Component: HistoryCardInner,
  layout: 'absolute-fill',
  schema: {
    title: {type: 'string', default: '', description: '建筑名称'},
    english: {type: 'string', default: '', description: '英文名称'},
    year: {type: 'string', default: '', description: '关键年份'},
    event: {type: 'string', default: '', description: '历史主题'},
    line1: {type: 'string', default: '', description: '历史简介一'},
    line2: {type: 'string', default: '', description: '历史简介二'},
    secondary: {type: 'string', default: '', description: '次要历史事件'},
    source: {type: 'string', default: '', description: '来源'},
    number: {type: 'string', default: '01', description: '站点序号'},
    duration: {
      type: 'number',
      default: 270,
      description: '简介时长（帧）',
      hiddenFromList: true,
    },
  },
});

export const OutroTitle = ({
  title = '历史，仍在这里回响。',
  duration = 210,
}: {
  title?: string;
  duration?: number;
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity: fade(frame - 80, duration - 80, 35, 8),
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 110,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 64,
          letterSpacing: 8,
          color: INK,
          textShadow: '0 2px 30px #eee9dd,0 0 50px #eee9dd',
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 210,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: 'Georgia,serif',
          fontSize: 22,
          letterSpacing: 5,
          color: GOLD,
        }}
      >
        FOUR LANDMARKS. ONE LIVING HISTORY.
      </div>
    </AbsoluteFill>
  );
};

export const AtlasOverlay = ({bgm = true}: {bgm?: boolean}) => {
  const frame = useCurrentFrame();
  const active = LANDMARKS.findIndex(
    (l) => frame >= l.from + 70 && frame < l.from + l.duration,
  );
  const pose = cameraPose(frame);
  const marker = active < 0 ? null : projectedLandmark(frame, active);
  const local = active < 0 ? 0 : frame - LANDMARKS[active].from;
  const music = sampleMusic(frame, bgm);
  const pinRipple =
    active < 0 ? null : arrivalRippleProgress(frame, active, bgm, 44);
  const musicBarOpacity =
    bgm ? fade(frame, TOTAL_FRAMES, 18, 24) * (0.45 + 0.55 * music.energy) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', fontFamily: SANS, color: INK}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 150px 45px rgba(238,233,221,.45)',
          border: '22px solid rgba(238,233,221,.55)',
        }}
      />
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.025,
        }}
      >
        <filter id="paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            seed="17"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-grain)" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 92,
          top: 65,
          display: 'flex',
          gap: 20,
          alignItems: 'center',
        }}
      >
        <span
          style={{fontFamily: 'Georgia,serif', fontSize: 26, letterSpacing: 3}}
        >
          WASHINGTON, D.C.
        </span>
        <span style={{width: 1, height: 20, background: '#b6b9a9'}} />
        <span style={{fontSize: 19, letterSpacing: 4, color: '#6f7d71'}}>
          首都历史巡游
        </span>
        {bgm && (
          <>
            <span style={{width: 1, height: 16, background: '#c6c2b2'}} />
            <div
              aria-hidden
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                height: 18,
                opacity: musicBarOpacity,
              }}
            >
              {music.bands.map((level, idx) => {
                const shaped =
                  idx === 0
                    ? clamp(music.bass * 0.95)
                    : idx === 1
                      ? clamp(level * 0.8 + music.beatPulse * 0.35)
                      : idx === 2
                        ? clamp(music.energy * 0.85 + music.beatPulse * 0.25)
                        : idx === 3
                          ? clamp(level * 0.72 + music.shimmer * 0.4)
                          : clamp(music.shimmer * 0.95);
                return (
                  <span
                    key={idx}
                    style={{
                      width: 2.5,
                      height: `${Math.round(3 + shaped * 15)}px`,
                      borderRadius: 1.5,
                      background: GOLD,
                    }}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 97,
          top: 58,
          width: 70,
          height: 85,
          textAlign: 'center',
        }}
      >
        <svg width="70" height="85" viewBox="0 0 70 85">
          <g transform={`rotate(${(-pose.bearing*180)/Math.PI},35,42.5)`}>
            <text x="35" y="20" textAnchor="middle" fill={INK} fontFamily="Georgia,serif" fontSize="21">N</text>
            <path d="M35 32 L47 75 L35 66 Z" fill="#7e8d7a" />
            <path d="M35 32 L23 75 L35 66 Z" fill="#263e3c" />
          </g>
        </svg>
      </div>
      {marker?.visible && (
        <div
          style={{
            position: 'absolute',
            left: marker.x - 24,
            top: marker.y - 32,
            opacity:
              clamp((local - 72) / 20) *
              clamp((LANDMARKS[active].duration - local) / 18),
          }}
        >
          {bgm && (
            <div
              style={{
                position: 'absolute',
                left: 24,
                top: 24,
                width: 48,
                height: 48,
                borderRadius: 999,
                border: `1.5px solid rgba(167,123,66,${(0.24 + 0.32 * music.beatPulse).toFixed(3)})`,
                transform: `translate(-50%, -50%) scale(${(1.12 + 0.14 * music.beatPulse + 0.08 * music.energy).toFixed(3)})`,
              }}
            />
          )}
          {pinRipple !== null && (
            <div
              style={{
                position: 'absolute',
                left: 24,
                top: 24,
                width: 48,
                height: 48,
                borderRadius: 999,
                border: `1.5px solid rgba(178,128,62,${(Math.pow(1 - pinRipple, 1.8) * 0.72).toFixed(3)})`,
                transform: `translate(-50%, -50%) scale(${(1 + (1 - Math.pow(1 - pinRipple, 3)) * 1.15).toFixed(3)})`,
              }}
            />
          )}
          <div
            style={{
              position: 'relative',
              width: 48,
              height: 48,
              borderRadius: 24,
              background: INK,
              color: '#fff9e9',
              border: '2px solid #dfc797',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Georgia,serif',
              fontSize: 22,
              boxShadow: '0 4px 16px #263e3c33',
            }}
          >
            0{active + 1}
          </div>
          <div
            style={{width: 1, height: 22, background: GOLD, marginLeft: 24}}
          />
        </div>
      )}
      {frame >= SHOTS.outro.from + 90 &&
        LANDMARKS.map((l, i) => {
          const p = projectedLandmark(frame, i);
          const reveal = outroPinProgress(frame, i, bgm);
          return (
            <div
              key={l.id}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y - 10 + (1 - reveal) * 10,
                opacity: reveal,
                translate: '-50% -100%',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  padding: '8px 16px',
                  background: 'rgba(245,242,233,.95)',
                  border: '1px solid #b4ad96',
                  fontFamily: SERIF,
                  fontSize: 32,
                  whiteSpace: 'nowrap',
                  color: INK,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Georgia,serif',
                    color: GOLD,
                    marginRight: 8,
                  }}
                >
                  0{i + 1}
                </span>
                {l.title}
              </div>
              <div
                style={{
                  height: 16,
                  width: 1,
                  background: GOLD,
                  margin: '0 auto',
                }}
              />
            </div>
          );
        })}
      <div
        style={{
          position: 'absolute',
          left: 95,
          right: 95,
          bottom: 83,
          borderTop: '1px solid #bdc0af',
          paddingTop: 23,
          display: 'flex',
          gap: 0,
        }}
      >
        {LANDMARKS.map((l, i) => {
          const visited = frame >= l.from + 90;
          const current = active === i;
          return (
            <div
              key={l.id}
              style={{
                width: '25%',
                display: 'flex',
                alignItems: 'center',
                gap: 15,
                color: current ? INK : visited ? '#788474' : '#9ba291',
              }}
            >
              <span
                style={{
                  fontFamily: 'Georgia,serif',
                  fontSize: 24,
                  color: visited ? GOLD : '#aeb4a4',
                }}
              >
                0{i + 1}
              </span>
              <span style={{fontFamily: SERIF, fontSize: 28, letterSpacing: 2}}>
                {l.title}
              </span>
              <span
                style={{
                  fontFamily: 'Georgia,serif',
                  fontSize: 19,
                  marginLeft: 7,
                  opacity: current ? 1 : 0.6,
                }}
              >
                {l.year}
              </span>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 95,
          bottom: 34,
          fontSize: 13,
          letterSpacing: 1.1,
          color: '#849080',
        }}
      >
        GEOGRAPHY: DC GIS / DC OPEN DATA · 建筑艺术化重建
      </div>
      <div
        style={{
          position: 'absolute',
          right: 95,
          bottom: 34,
          fontFamily: 'Georgia,serif',
          fontSize: 14,
          letterSpacing: 2,
          color: '#849080',
        }}
      >
        38°53′ N &nbsp; 77°02′ W
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 3,
          width: `${(frame / (TOTAL_FRAMES - 1)) * 100}%`,
          background: GOLD,
          opacity: 0.68 + 0.25 * music.energy,
        }}
      />
    </AbsoluteFill>
  );
};
