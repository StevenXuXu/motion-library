import Foundation
import AVFoundation

struct NoteEvent: Decodable {
    let time: Double
    let duration: Double
    let midi: UInt8
    let velocity: UInt8
}

struct CCEvent: Decodable {
    let time: Double
    let cc: UInt8
    let value: UInt8
}

struct TrackSpec: Decodable {
    let id: String
    let program: UInt8
    let volume: Float
    let pan: Float
    let lowpassHz: Float?
    let highpassHz: Float?
    let warmBoostDb: Float?
    let notes: [NoteEvent]
    let controls: [CCEvent]?
}

struct ScoreSpec: Decodable {
    let sampleRate: Double
    let durationSec: Double
    let reverbWet: Float
    let tracks: [TrackSpec]
}

enum ScheduledKind {
    case noteOn(Int, UInt8, UInt8)
    case noteOff(Int, UInt8)
    case cc(Int, UInt8, UInt8)
}

struct ScheduledEvent {
    let sample: Int64
    let priority: Int // 0 = noteOff, 1 = cc, 2 = noteOn
    let kind: ScheduledKind
}

let args = CommandLine.arguments
guard args.count >= 3 else {
    fputs("Usage: swift render-score.swift <score.json> <output.wav>\n", stderr)
    exit(1)
}

let scorePath = args[1]
let outPath = args[2]

do {
    let data = try Data(contentsOf: URL(fileURLWithPath: scorePath))
    let spec = try JSONDecoder().decode(ScoreSpec.self, from: data)
    let sr = spec.sampleRate
    let totalSamples = Int64(ceil(spec.durationSec * sr))

    let dlsURL = URL(fileURLWithPath: "/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls")
    guard FileManager.default.fileExists(atPath: dlsURL.path) else {
        fputs("Error: macOS CoreAudio soundbank not found at \(dlsURL.path)\n", stderr)
        exit(1)
    }

    let engine = AVAudioEngine()
    let orchestraBus = AVAudioMixerNode()
    let reverb = AVAudioUnitReverb()
    reverb.loadFactoryPreset(.largeHall2)
    reverb.wetDryMix = spec.reverbWet
    engine.attach(orchestraBus)
    engine.attach(reverb)

    let stereoFormat = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 2)!
    engine.connect(orchestraBus, to: reverb, format: stereoFormat)
    engine.connect(reverb, to: engine.mainMixerNode, format: stereoFormat)

    var samplers: [AVAudioUnitSampler] = []
    var eqNodes: [AVAudioUnitEQ] = []

    for track in spec.tracks {
        let sampler = AVAudioUnitSampler()
        sampler.volume = track.volume
        sampler.pan = track.pan

        let eq = AVAudioUnitEQ(numberOfBands: 3)
        // Band 0: High-pass to remove sub-rumble mud
        let hp = eq.bands[0]
        hp.filterType = .highPass
        hp.frequency = track.highpassHz ?? 42.0
        hp.bypass = false

        // Band 1: Warm low-mid body shelf/peak around 260 Hz
        let warm = eq.bands[1]
        warm.filterType = .parametric
        warm.frequency = 260.0
        warm.bandwidth = 1.2
        warm.gain = track.warmBoostDb ?? 1.5
        warm.bypass = false

        // Band 2: Low-pass to tame GM high-end harshness into velvety acoustic timbre
        let lp = eq.bands[2]
        lp.filterType = .lowPass
        lp.frequency = track.lowpassHz ?? 6500.0
        lp.bypass = false

        engine.attach(sampler)
        engine.attach(eq)
        engine.connect(sampler, to: eq, format: stereoFormat)
        engine.connect(eq, to: orchestraBus, format: stereoFormat)

        samplers.append(sampler)
        eqNodes.append(eq)
    }

    let blockFrames: AVAudioFrameCount = 128
    try engine.enableManualRenderingMode(.offline, format: stereoFormat, maximumFrameCount: blockFrames)
    try engine.start()

    for (idx, track) in spec.tracks.enumerated() {
        try samplers[idx].loadSoundBankInstrument(
            at: dlsURL,
            program: track.program,
            bankMSB: UInt8(kAUSampler_DefaultMelodicBankMSB),
            bankLSB: UInt8(kAUSampler_DefaultBankLSB)
        )
        // Initialize neutral expression & slight chorus/reverb send inside synth
        samplers[idx].sendController(11, withValue: 112, onChannel: 0)
        samplers[idx].sendController(91, withValue: 38, onChannel: 0)
        samplers[idx].sendController(93, withValue: 12, onChannel: 0)
    }

    var events: [ScheduledEvent] = []
    events.reserveCapacity(8192)
    for (idx, track) in spec.tracks.enumerated() {
        for n in track.notes {
            let startS = max(0, Int64(llround(n.time * sr)))
            let endS = max(startS + 1, Int64(llround((n.time + n.duration) * sr)))
            if startS < totalSamples {
                events.append(ScheduledEvent(sample: startS, priority: 2, kind: .noteOn(idx, n.midi, n.velocity)))
            }
            if endS < totalSamples {
                events.append(ScheduledEvent(sample: endS, priority: 0, kind: .noteOff(idx, n.midi)))
            }
        }
        if let controls = track.controls {
            for c in controls {
                let s = max(0, Int64(llround(c.time * sr)))
                if s < totalSamples {
                    events.append(ScheduledEvent(sample: s, priority: 1, kind: .cc(idx, c.cc, c.value)))
                }
            }
        }
    }

    events.sort {
        if $0.sample != $1.sample { return $0.sample < $1.sample }
        return $0.priority < $1.priority
    }

    let outURL = URL(fileURLWithPath: outPath)
    let outFile = try AVAudioFile(forWriting: outURL, settings: [
        AVFormatIDKey: kAudioFormatLinearPCM,
        AVSampleRateKey: sr,
        AVNumberOfChannelsKey: 2,
        AVLinearPCMBitDepthKey: 24,
        AVLinearPCMIsFloatKey: false,
        AVLinearPCMIsBigEndianKey: false,
    ])

    let buffer = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: blockFrames)!
    var currentSample: Int64 = 0
    var eventIdx = 0

    while currentSample < totalSamples {
        while eventIdx < events.count && events[eventIdx].sample <= currentSample {
            let ev = events[eventIdx]
            switch ev.kind {
            case .noteOn(let t, let midi, let vel):
                samplers[t].startNote(midi, withVelocity: vel, onChannel: 0)
            case .noteOff(let t, let midi):
                samplers[t].stopNote(midi, onChannel: 0)
            case .cc(let t, let cc, let val):
                samplers[t].sendController(cc, withValue: val, onChannel: 0)
            }
            eventIdx += 1
        }

        let nextEventSample = eventIdx < events.count ? events[eventIdx].sample : totalSamples
        let remaining = totalSamples - currentSample
        let step = min(Int64(blockFrames), min(remaining, max(1, nextEventSample - currentSample)))
        let status = try engine.renderOffline(AVAudioFrameCount(step), to: buffer)
        if status == .success {
            try outFile.write(from: buffer)
            currentSample += Int64(buffer.frameLength)
        } else if status == .insufficientDataFromInputNode {
            break
        } else if status == .cannotDoInCurrentContext {
            continue
        } else {
            throw NSError(domain: "RenderScore", code: Int(status.rawValue), userInfo: [NSLocalizedDescriptionKey: "Offline render failed with status \(status.rawValue)"])
        }
    }

    engine.stop()
    // Keep eqNodes referenced until after stop
    _ = eqNodes.count
    print("Rendered \(currentSample) samples (\(String(format: "%.2f", Double(currentSample)/sr))s) across \(spec.tracks.count) orchestral tracks -> \(outPath)")
} catch {
    fputs("Render error: \(error)\n", stderr)
    exit(1)
}
