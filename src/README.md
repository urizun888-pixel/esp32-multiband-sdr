# Software reference

The firmware samples the receiver of the ESP32-C6 and streams a bandwidth of 100 kHz over USB. The host program demodulates it to
48 kHz audio, decodes several packet protocols and serves the user interface as a web page.

**This project is receive only:** the firmware does not transmit.

Installation is described in the [main README](../README.md#getting-started), the theory of operation in the
[technical report](https://kbeckmann.github.io/esp32-multiband-sdr/docs/findings.html).

## Command line

```sh
./flash -p PORT                    # build and write the firmware; PORT: the UART port
./run [options] web [MHZ] [MODE]   # user interface in the browser
./run [options] MHZ [MODE]         # terminal only
./run [options] adsb               # ADS-B at 1090 MHz, terminal only
./run --test                       # self-tests with synthetic signals, no board required
```

`MODE` is `am`, `fm`, `nfm`, `usb`, `lsb` or `cw`. NFM is intended for channels of 12.5 kHz.

| Option | Function | Default |
|---|---|---|
| `-g N` | gain index, 0 to 79, or `auto` | `auto` |
| `-p PPM` | crystal correction | 0 |
| `-o KHZ` | LO offset from the tuned frequency, -45 to 45 | 25 |
| `-D` | disable the DC notch | |
| `-w FILE` | write audio to a WAV file, `-` for stdout, without audio output | |
| `-r FILE` | record raw I/Q samples, 25 MB per minute | |
| `-R FILE` | decode such a recording, no board required; with `-w`: write the DMR voice in it | |
| `-t SEC` | stop after this time | |
| `-v PCT` | volume | 70 |
| `-d PORT` | USB port | detected |
| `-P N` | port of the web page | 8073 |
| `-T N` | port of the `rtl_tcp` server | 1234 |
| `-A` | accept connections from the network, **without a password** | this computer only |

Keys in the terminal: left and right tune, up and down change the step, `a` `f` `n` `u` `l` `c` select the mode, `+` `-` volume,
`m` mute, `[` `]` gain, `s` squelch, `q` quit.

Direct audio output is available on macOS only. On other systems, use a pipe: `./run -w - 2440 usb | aplay`.

## User interface

The page is a single handwritten file without external packages. All open pages control the same receiver. Audio is played by the
program, not by the browser.

| Key | Function |
|---|---|
| left, right | tune by one step |
| `0` to `9` | enter a frequency in MHz |
| `,` `.` | previous, next channel |
| `a` `f` `n` `u` `l` `c` | AM, FM, NFM, USB, LSB, CW |
| `m` | mute |
| `i` | spurious signal test |
| `v` `t` `p` | show or hide waterfall, tuner, packets |
| `w` | wide view |

### Tuning

- **Frequency display:** click and type a value, or point at a digit and change it by typing, scrolling or with the arrow keys.
- **Ruler and band plan:** click or drag the ruler, or click a channel in the band plan.
- **Spectrum and waterfall:** operated as in gqrx:

| Action | Effect |
|---|---|
| click, drag, wheel | tunes within the received 100 kHz, the LO is unchanged |
| drag the frequency axis | moves the LO |
| drag a filter edge | changes the filter bandwidth |
| Ctrl and wheel | zooms |

Levels are in dBFS. `Auto demod` selects the mode from the band plan. The squelch threshold is set 6 dB above the level present when
it is switched on. `Scan channels` steps through the channels of the current band and stops at activity. It measures the idle level
first and requires quiet channels at the start.

The band plan is `bands.js`, plain data with 186 bands and 2287 channels.

### LO offset

The center of the received 100 kHz contains a DC spike. The LO is therefore placed 25 kHz beside the tuned frequency.

- **`LO offset`** changes the distance.
- **`LO hold`** keeps the LO in place while tuning, as long as the frequency is within the 100 kHz.
- **`DC block`** suppresses the spike with a notch of approx. 30 Hz.

### Spurious signal test

`Spurious signal test` shifts the LO and observes how each signal in view moves. A signal received through the intended LO ratio
stays at its frequency, one received through another ratio does not. Signals are classified as valid, spurious or crystal harmonic.

### Wide view

`Wide view` displays a span of 100 kHz to 3 GHz by sweeping, without audio. Drag to move, scroll to zoom, click a signal to receive
it. Pressing the button again returns to the previous frequency.

| Span | Bin width | Capture |
|---|---:|---|
| up to 0.6 MHz | 0.98 kHz | 1 ms at 16 MS/s, visible part only |
| 0.6 to 3 MHz | 4.9 kHz | 0.2 ms at 80 MS/s, visible part only |
| above 3 MHz | 78 kHz | 0.2 ms at 80 MS/s per section of 20 MHz |

Sequence of a sweep:

1. Tune the LO to a section of 20 MHz.
2. Capture 0.2 ms at 80 MS/s and use 20 MHz of the resulting spectrum.
3. Compute the FFTs. Capture and FFTs take approx. 12 ms.
4. Continue with the next section, and restart after the last one.

Bursts between two captures are not detected. Thin lines in the spectrum mark the section boundaries.

### Scanner

`Scan` sweeps the given range and lists the signals found.

- **`Passes`:** captures per section, 6 or 1. The maximum per bin is kept. Ranges with LO ratios other than 1/6, 5/6 and 6/6 use a third of
  them.
- **`Auto stop`:** stops at a narrowband signal and continues 3 s after it has ended.
- **`Exclude all`:** hides the signals listed at present, so that only new ones appear.
- **`Crystal harmonics`:** shows the multiples of 40 MHz, which originate from the on-board crystal and are hidden by default.

Strong signals can appear a second time as an I/Q image, mirrored around the LO.

### Channel occupancy

`Wi-Fi 2.4 GHz` and `Bluetooth LE` list networks and devices and measure the activity per channel. Both can be combined. The board
alternates between the hardware decoders of the chip and sweeps.

- The bars show the percentage of time with activity. Their height also accounts for the number of networks.
- The green frame marks the least occupied of channels 1, 6 and 11.
- The scan is passive: names that are sent only on request are missing.
- Classic Bluetooth is not decoded, but counts as activity.

`Wi-Fi 5 GHz` in this panel uses the LO ratios 14/6 and 13/6. **No signal has been received this way.** An apparently free channel
is not meaningful. Frames at 5 GHz are received through 11/6, see [below](#80211-frames-at-5-ghz).

## Use with gqrx, SDR++ and other programs

`./run web` includes a server for the `rtl_tcp` protocol, on port 1234.

- **gqrx:** device string `rtl_tcp=127.0.0.1:1234`, input rate 250000. Above 2200 MHz, enable `No limits`.
- **SDR++:** source RTL-TCP, host 127.0.0.1, port 1234, 250 kHz. Not tested.
- **Others:** any program with an rtl_tcp source. Not tested.

Sample rates from 100 kS/s to 3.2 MS/s are accepted; only the center 100 kHz carry a signal. Samples have 8 bits: set the gain so
that the noise floor is just visible. The server accepts one client at a time. Audio output is paused while it is connected, the page
remains usable. The protocol limits the frequency to 4295 MHz.

## Packet analyzer

`Packets` lists all decoded packets. Select one to see its fields and raw bytes.

| Column | Content |
|---|---|
| No., Time, MHz | running number, time of reception, frequency |
| Source, Destination | 802.11 address or DMR ID |
| Protocol, Bytes | protocol and length |
| SNR | in dB; for 802.11 at 2.4 GHz the signal strength in dBm |
| × | number of repetitions; `Repeats` lists them individually |
| Info | summary of the content |

- **Filter:** all terms must occur in the packet. A leading minus excludes a term: `-beacon`.
- **Follow:** keeps the latest packet in view.

The page keeps 5000 packets. Export to a capture file is not implemented.

### Narrowband protocols

These decoders operate in every mode, on signals at the tuned frequency:

| Protocol | Typical frequency, MHz | Decoded content | Verified with |
|---|---|---|---|
| **DMR** | 433.450, repeaters, PMR446 | calls, names, text messages | handheld transceiver, simplex |
| **DMR positions** | as above | positions | synthetic signals only |
| **APRS** | 432.500 | positions including Mic-E, messages, comments; 1200 baud | synthetic signals only |
| **POCSAG** | 439.9875 | address and message; 512, 1200 and 2400 baud | synthetic signals only |

FSK packets are detected anywhere within the 100 kHz: any preamble at 300 to 50,000 baud, and the sync word `D391D391` at 38400 baud.
Bits are listed without further decoding. Verified with synthetic signals only.

Encrypted DMR is not decoded. A DMR signal should be within 3 kHz of the tuned frequency; a constant offset is corrected with `-p`.

Recordings can be decoded later without the board:

```sh
./run -r test.rec web 433.45   # record
./run -R test.rec              # list the messages
```

### Voice in DMR calls (optional)

DMR encodes voice with the AMBE+2 codec. This project contains no decoder for it. Voice is played if
[mbelib-neo](https://github.com/arancormonk/mbelib-neo) (GPL-2.0 or later) is installed in the folder `mbelib`:

```sh
# in the source directory of mbelib-neo, tested with 2.6.16
cmake -B build -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX=/path/to/src/mbelib
cmake --build build && cmake --install build
```

The next `./run` detects the folder and rebuilds the program. The codec may be covered by patents in some countries, see the
[patent notice](https://github.com/arancormonk/mbelib-neo/blob/main/legal/patents.md).

`./run -R test.rec -w voice.wav` writes the voice of a recording to a file.

### 802.11 frames at 2.4 GHz

`Wi-Fi 2.4 GHz` in the packet window lists the frames received by the hardware decoder of the chip on the selected channel: beacons, probe
requests, RTS, CTS, acknowledgments and data frames. Of data frames, the board transfers the first 24 bytes only, without payload.
Data frames with two spatial streams cannot be received with a single antenna.

### 802.11 frames at 5 GHz

`Wi-Fi 5 GHz` in the packet window decodes frames in software. The transmitter must be close to the board. Channels 36 to 44 are
observed, or 52 to 60 if the tuned frequency is above 5250 MHz.

| Frames | Decoded content | Verified with |
|---|---|---|
| block ack, RTS, CTS | complete, with valid FCS; duplicates on three channels are combined | real devices |
| 802.11ac data | PHY header: bandwidth, streams, rate | real devices |
| beacons | beginning, including the network name | synthetic signals only |
| 802.11n data | PHY header | not verified |
| 802.11ax data | duration only | not verified |

The board captures 0.2 ms approx. 12 times per second. This covers approx. 1 in 400 frames.

### Remote ID

`Remote ID` combines the 802.11 and Bluetooth LE decoders at 2.4 GHz and lists drone identification according to ASTM F3411. Verified
with synthetic packets only.

## ADS-B

`Receive` in the panel `ADS-B (1090)`, or `./run adsb`, decodes Mode S and ADS-B at 1090 MHz: flight, altitude, speed and position,
in the browser with a map. The board detects the preamble at 2 MS/s and transfers matching sections only (`firmware/main/pulses.h`). The host decodes them
(`adsb.c`).

In the self-test, 92% of the synthetic messages are decoded at an SNR of 16 dB. **No message has been received off the air.**
1090 MHz is received through the LO ratio 3/6, and cellular signals near 1827 MHz interfere through 5/6.

## Frequency ranges

| Range, MHz | LO ratio | Reception of external signals |
|---|---|---|
| 351-363 | 1/6 | experimental; 351.2 MHz not yet verified on this project |
| 363-492 | 1/6 | verified at 433 and 446 MHz |
| 713-972 | 2/6 | unverified |
| 1071-1461 | 3/6 | unverified |
| 1800-2206 | 5/6 | verified |
| 2206-2934 | 6/6 | verified |
| 2934-4879 | 7/6, 9/6, 10/6 | unverified |
| 4879-5367 | 11/6 | verified at 5190 and 5210 MHz, transmitter close to the board |
| 5367-7321 | 13/6, 14/6, 15/6 | unverified |

The settings are defined in `firmware/main/tuning.h`. Frequencies between the ranges, and below 351 MHz, are not reachable.

The 351-363 MHz segment is an experimental extension: at 351.2 MHz, continuous reception uses approximately 2083.35 MHz PLL
with the default +25 kHz LO offset. A separate ESP32-C6 SDR implementation measured reception at PLL settings of 1950 and
2100 MHz, which supports trying this setting, but does not verify 351.2 MHz reception with this project's LO conversion, firmware
or board. See the ESP-SDR project's [measured reception range](https://github.com/ESPARGOS/esp-sdr/blob/main/docs/rx-controls.md#measured-reception-range).


- **Spurious responses:** all LO ratios are active at the same time. At 363-492 MHz, a signal at 5 × (f - 4 MHz) + 4 MHz is received
  as well. Except in the range 1800-2934 MHz, sweeps use up to five LO settings per section and keep the minimum.
- **Crystal harmonics:** the 40 MHz crystal yields a constant carrier at each multiple, such as 2240 and 2440 MHz. They are suitable
  as test signals.
- **Crystal tolerance:** a deviation of 1 ppm corresponds to 2.4 kHz at 2.4 GHz, or 0.43 kHz at 433 MHz. The development board requires
  `-p -9.9`.
- **Range limits:** the 351-363 MHz segment operates close to the newly lowered software PLL limit and is not yet verified with this
  project. The lowest 3 MHz of 363-492 MHz and the lowest 10 MHz of 1800-2206 MHz are also at the limit of the PLL. Other boards may
  not reach them.
- **Antenna:** designed for 2.4 GHz. Sensitivity decreases with distance from that band.

## Gain

The firmware controls the gain, unless it is set manually. The gain index is at most 60: below 55, ADC noise dominates, and above 60
there is no improvement. A strong signal reduces the gain within 3 ms. After 10 s without one, it is raised again. The cause can be
outside the displayed range, because the control operates on the full captured bandwidth.

Unless set manually, the gain is fixed at 45 for sweeps and at 60 for 802.11 frames at 5 GHz. If strong signals cause spurious ones, reduce the gain.

## Signal processing

```
antenna -> LNA, mixer, low-pass -> ADC, 80 MS/s -> every 5th sample to SRAM, 16 MS/s     hardware
        -> fs/4 shift, sum of 16 -> 1 MS/s -> 1-2-1 kernel -> 500 kS/s -> FIR -> 100 kS/s  firmware
        -> USB -> fine tuning, channel filter, demodulator, decoders -> 48 kS/s            host
```

The LO is placed 4 MHz beside the wanted signal, so that the DC offset of the receiver is outside the result. Samples are written
alternately to two SRAM banks of 64 kB. Processing takes approx. 68% of the CPU time. Interrupts are disabled during capture, and USB
is operated by polling.

## Source files

Kernel coding style, checked with `checkpatch.pl --strict`.

| File | Content |
|---|---|
| `sdr.c` | options, keyboard, main loop |
| `board.c` | USB, tuning, sweeps |
| `demod.c` | demodulators, channel filter, resampling to 48 kHz |
| `decoders.c`, `channel.c` | dispatch to the narrowband decoders; their channel filter |
| `dmr.c`, `dmr_data.c`, `dmr_fec.c`, `dmr_test.c` | DMR: calls; messages and positions; error correction; self-test |
| `voice.c` | DMR voice, requires mbelib-neo |
| `aprs.c`, `pocsag.c`, `fsk.c` | APRS; POCSAG; generic FSK |
| `wifi.c`, `wifi_test.c` | 802.11 receiver for 5 GHz, frame parser; self-test |
| `netscan.c`, `remote_id.c` | networks, Bluetooth LE and channel occupancy; Remote ID |
| `adsb.c` | Mode S and ADS-B |
| `packets.c`, `record.c` | packet log; raw recordings |
| `web.c`, `rtl_tcp.c` | web server; `rtl_tcp` server |
| `audio.c`, `util.c` | audio output and WAV files; helper functions |
| `index.html`, `bands.js` | user interface; band plan |
| `firmware/main/main.c` | capture loop, decimation, AGC, sweeps, USB commands |
| `firmware/main/radio.c` | PLL, LO divider, gain, low-pass, capture unit |
| `firmware/main/nets.c` | 802.11 and Bluetooth LE through the hardware decoders of the chip |
| `firmware/main/*.h` | `tuning.h`, `pulses.h` and `nets.h` are shared with the host program |

## USB protocol

Commands are lines of text. PLL frequencies are in kHz, 2080000 to 2930000 (the 2080-2150 MHz portion is experimental). `divider` is the LO divider bit, 0 or 1. Any byte stops the
operation in progress. All binary data is little endian.

| Command | Function | Reply |
|---|---|---|
| `T <pll> <divider> [gain]` | tune and stream; gain 0 to 79, -1: automatic | `SDR1` |
| `A <pll> <divider> [gain]` | tune and transfer possible ADS-B messages only; gain 0 to 79, -1: AGC of the PHY | `ADS1` |
| `S <gain> <passes> <from>-<to> ...` | sweep in sections of 20 MHz; limits in MHz, each part within one range | `SWP1` |
| `Z <pll below> <pll above> <divider> <gain> <passes> <fine>` | sweep of a narrow span, with the LO below and above it, reversed for negative LO ratios; `fine` 0 or 1 | `ZOM1` |
| `W <ms> <ms BLE> <MHz>,<pll>,<divider> ...` | receive beacons at these channels, then Bluetooth LE | `PKT1` |
| `L <MHz>,<pll>,<divider>` | transfer all 802.11 frames of a channel | `PKT1` |
| `M` | free memory | text |
| `X` | stop | |

| Reply | Bytes | Content | Definition |
|---|---:|---|---|
| `SDR1` | 492 | u32 sample count, u8 CPU load in %, u8 gain, u8 gaps, u8 lost frames, 120 × (i16 I, i16 Q) | `struct frame`, `main.c` |
| `SWP1` | 264 | u16 MHz, u8 gain, u8 unused, 256 × u8 level in 0.5 dB | `struct sweep_frame`, `main.c` |
| `ZOM1` | 652 | u32 PLL, u8 fine, u8 gain, u16 unused, 640 × u8 level in 0.5 dB; bins of 4.883 kHz, fine: 0.977 kHz | `struct zoom_frame`, `main.c` |
| `ADS1` | 264 | time, levels, status, 244 × u8 power at 2 MS/s | `struct piece`, `pulses.h` |
| `PKT1` | 260 | channel, length, type, signal strength, up to 248 bytes of data | `struct packet`, `nets.h` |

Each reply begins with its name, 4 characters, included in the size.

Commands for experiments:

| Command | Function |
|---|---|
| `R`, `R80` | 16384 raw samples at 16 or 80 MS/s, reply `RAW1` |
| `N <pll> <divider> <gain>` | tune without streaming |
| `F <MHz> <kHz>` | set the PLL only |
| `i <block> <host> <reg>`, `I <block> <host> <reg> <value>` | read, write an analog register; `reg` and `host` decimal, others hexadecimal |
| `p <address>`, `P <address> <value>` | read, write a digital register, hexadecimal |

The registers are listed in the [register map](https://kbeckmann.github.io/esp32-multiband-sdr/docs/findings.html#map).
