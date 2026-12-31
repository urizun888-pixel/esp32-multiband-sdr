<div align="center">

# esp32-multiband-sdr

### Unlocks the radio spectrum of an unmodified ESP32-C6

**Sold as a 2.4 GHz chip. Unlocked: 351-492 (351-363 MHz experimental), 713-972, 1071-1461 and 1800-7321 MHz.**

**RECEIVE ONLY.** Firmware only, unmodified hardware: an ESP32-C6 board and a USB cable.

[![chip: ESP32-C6](docs/badges/chip.svg)](https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/badges/chip.svg)
[![ESP-IDF 6.1](docs/badges/esp-idf.svg)](https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/badges/esp-idf.svg)
[![radio: receive only](docs/badges/radio.svg)](https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/badges/radio.svg)
[![license: GPL-3.0](docs/badges/licence.svg)](https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/badges/licence.svg)

[![100% Artisanal Tokens - Certified AI Slop Pro Max](docs/badges/ai-slop-deluxe.svg)](https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/badges/ai-slop-deluxe.svg)

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/sweep3d.png"><img src="docs/sweep3d.png" width="100%" alt="3D plot of 363 to 7321 MHz over 5 minutes, with signals from a handheld transceiver, cellular base stations, Wi-Fi and Bluetooth"></a>

<sub><b>Measured spectrum</b>, 363 to 7321 MHz over 5 minutes. Harmonics of the on-board crystal are removed.<br>Orange and blue: reception verified. Gray: reception unverified. The frequency axis is compressed above 2934 MHz. The experimental 351-363 MHz extension added in this fork is not included in this original plot.</sub>

**[Technical report with interactive 3D plots](https://kbeckmann.github.io/esp32-multiband-sdr/docs/findings.html)**

</div>

## Overview

This is the public source code of a hobby project. It will not be maintained.

**This project is receive only:** the firmware does not transmit.

The ESP32-C6 integrates a direct-conversion 2.4 GHz receiver with 10-bit I/Q converters at 80 MS/s. This project uses it as a
general-purpose software-defined radio (SDR). The firmware sets the LO, captures raw I/Q samples through an undocumented debug
facility, decimates them to 100 kS/s and streams them over USB. Demodulation and decoding run on the host, with a user interface
in the web browser.

<div align="center">

https://github.com/user-attachments/assets/35bb80d7-1043-4f21-8395-e1ece7fc0d99

<sub><b>Demonstration with real signals:</b> the 2.4 GHz band, zoom from 100 MHz to 100 kHz on the 1840 MHz crystal harmonic, analog voice at 433.475 MHz, a DMR call and a text message at 433.450 MHz, then Wi-Fi frames at 5 GHz and 2.4 GHz.<br>The voice, DMR and 5 GHz parts are replayed from recordings. Names, identifiers and most of each address are masked.</sub>

</div>

### Getting started

Required: an ESP32-C6 board with two USB ports (UART and native USB), a C compiler and
[ESP-IDF 6.1](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c6/get-started/), installed in `~/esp/esp-idf` or at the
path in `IDF_PATH`.

```sh
git clone https://github.com/kbeckmann/esp32-multiband-sdr
cd esp32-multiband-sdr/src

./flash -p PORT     # once: build the firmware and flash it, PORT is the UART port
./run web           # build the program, start it and open http://localhost:8073
```

1. **Connect both USB ports** of the board. The UART port is used for flashing, the native USB port for operation.
2. **Find the UART port:** `ls /dev/cu.usbmodem*` on macOS, `ls /dev/ttyACM* /dev/ttyUSB*` on Linux. To tell the ports apart,
   disconnect one and list again. `./run` detects the native USB port by itself.
3. **Verify operation:** press the preset **Xtal 2240**. A constant tone confirms operation. It is a harmonic of the
   on-board crystal and requires no antenna signal.

Audio is played by the program, not by the browser. `Ctrl+C` in the terminal stops it. Developed and tested on macOS; Linux is
supported in the code but untested; there, open the address manually, and audio output requires a pipe.

Options, DMR voice, recording, use with gqrx and the USB protocol: see the [software reference](src/README.md).

### Unlocked spectrum

The ESP32-C6 is specified for the 2.4 GHz band only. The receive path is not limited to it. Three mechanisms extend the range,
**in software alone**:

1. **PLL range:** the original project validated operation from approx. 2141 to 2931 MHz. This fork experimentally permits PLL requests down to 2080 MHz for the 351-363 MHz segment; this lower range is not yet validated on this project or board.
2. **LO divider:** one undocumented register bit changes the LO ratio from 6/6 to 5/6 of the PLL frequency.
3. **Harmonic mixing:** the mixer clocks are square waves. Their odd harmonics yield further responses, among them 1/6 and 11/6.

**As specified:** 2400-2483.5 MHz, 84 MHz wide.

**Unlocked:**

| Range | Width | Typical signals | Reception of external signals |
|---|---:|---|---|
| **351-363 MHz** | 12 MHz | Experimental low-band extension, including 351.2 MHz | 🟡 PLL range extended; reception not yet verified on this project |
| **363-492 MHz** | 129 MHz | PMR446, 70 cm amateur radio, 433 MHz ISM | ✅ verified at 433 and 446 MHz |
| **713-972 MHz** | 259 MHz | 868 MHz ISM, cellular | 🟡 tunable, unverified |
| **1071-1461 MHz** | 390 MHz | ADS-B, 23 cm amateur radio | 🟡 tunable, unverified |
| **1800-2934 MHz** | 1134 MHz | cellular, DECT, 13 cm amateur radio, Wi-Fi, Bluetooth | ✅ verified: cellular, Wi-Fi, Bluetooth |
| **2934-4879 MHz** | 1945 MHz | 5G | 🟡 tunable, unverified |
| **4879-5367 MHz** | 488 MHz | 802.11 at 5 GHz | ✅ verified at 5190 and 5210 MHz, transmitter close to the board |
| **5367-7321 MHz** | 1954 MHz | 802.11 at 5 and 6 GHz | 🟡 tunable, unverified |

🟡: the tuning follows from the harmonic model.

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/coverage.svg"><img src="docs/coverage.svg" width="100%" alt="Original tuning coverage from 363 to 7321 MHz; does not include the experimental 351-363 MHz extension"></a>

Total: 6311 MHz, of which 1751 MHz are verified, approx. **20 times** the specified band. The 351-363 MHz extension is experimental and not yet verified on the air. Not reachable: below 351
(**FM broadcast, airband and marine VHF**), 492-713, 972-1071, 1461-1800 and above 7321 MHz.

Instantaneous bandwidth: 100 kHz. Wider spans are swept, see [Bandwidth and sweeping](#bandwidth-and-sweeping).

## User interface

<div align="center">

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/tuner.png"><img src="docs/tuner.png" width="74%" alt="The tuner in the browser: spectrum, waterfall and controls"></a>&nbsp;
<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/phone.png"><img src="docs/phone.png" width="21%" alt="The same page on a phone"></a>

<sub><b>Swept spectrum</b> of the 2.4 GHz band on desktop and phone: 802.11 channels as wide bars, Bluetooth as short dashes.</sub>

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/nfm.png"><img src="docs/nfm.png" width="100%" alt="Spectrum and waterfall at 433.475 MHz with a voice transmission, next to the receiver controls"></a>

<sub><b>Narrow FM</b> at 433.475 MHz: voice from a handheld transceiver, replayed from raw samples.</sub>

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/scan.png"><img src="docs/scan.png" width="49%" alt="A scan from 1800 to 2934 MHz"></a>&nbsp;
<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/channels.png"><img src="docs/channels.png" width="49%" alt="Occupancy of each Wi-Fi, Zigbee and Bluetooth channel"></a>

<sub><b>Left: scanner</b>, 1800 to 2934 MHz. <b>Right: channel occupancy</b> at 2.4 GHz. Network names are masked.</sub>

</div>

## Packet analyzer

Decoded frames are listed with source, destination, SNR and a summary, similar to Wireshark. The detail view shows the parsed
fields and the raw bytes. The list can be filtered by keyword.

<div align="center">

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/packets.png"><img src="docs/packets.png" width="100%" alt="List of Wi-Fi frames at 2437 MHz; parsed fields and raw bytes of the selected frame below"></a>

<sub><b>802.11 frames</b> at 2437 MHz, with parsed fields and raw bytes. Measured; names and most of each address are masked.</sub>

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/dmr.png"><img src="docs/dmr.png" width="100%" alt="Waterfall at 433.45 MHz with a DMR call and a text message, and the list of both"></a>

<sub><b>DMR</b> at 433.450 MHz: a voice call and a text message from a handheld transceiver. Measured, replayed from raw samples; names and identifiers are masked.</sub>

</div>

### Supported protocols

| Protocol | Decoded content | Evidence |
|---|---|---|
| **DMR** | calls with source and destination, names, text messages, positions | off the air; positions: synthetic signals only |
| **DMR voice** | live playback or WAV file; requires the external library [mbelib-neo](src/README.md#voice-in-dmr-calls-optional) | off the air |
| **802.11, 2.4 GHz** | management and control frames, headers of data frames | off the air |
| **802.11, 5 GHz** | control frames, PHY headers of 802.11ac data frames; transmitter close to the board | off the air |
| **Bluetooth LE** | advertising packets | off the air |
| **APRS** | positions, messages, comments | synthetic signals only |
| **POCSAG** | pager address and message | synthetic signals only |
| **ADS-B** | flight, altitude, speed, position | synthetic signals only |
| **FSK, generic** | raw bits after a preamble, 300 to 50,000 baud | synthetic signals only |
| **Remote ID** | drone identification over Wi-Fi and Bluetooth LE | synthetic packets only |

Encrypted content is not decrypted.

## Features

| Feature | Description |
|---|---|
| **Demodulation** | AM, FM, NFM, USB, LSB, CW; 48 kHz audio |
| **Spectrum and waterfall** | 100 kHz continuous; up to 3 GHz by sweeping, see [Bandwidth and sweeping](#bandwidth-and-sweeping) |
| **AGC** | in firmware, attack within 3 ms; manual gain available |
| **Scanner** | 1800-2934 MHz in about 4 seconds |
| **Band plan** | 186 bands and 2,287 channels |
| **Channel occupancy** | Wi-Fi, Zigbee and Bluetooth at 2.4 GHz |
| **Recording** | raw I/Q samples for later decoding, audio as WAV |
| **`rtl_tcp` server** | tested with gqrx; SDR++ and others not yet tested |

## Bandwidth and sweeping

Continuous reception is limited to **100 kHz**. Every wider span is composed of short captures taken sequentially.

| Span | Method | Bin width | Continuous |
|---|---|---|:---:|
| 100 kHz | gapless I/Q over USB; input of audio, decoders, recording and `rtl_tcp` | approx. 0.2 kHz | yes |
| up to 0.6 MHz | one section, repeated, 1 ms at 16 MS/s | 0.98 kHz | no |
| 0.6 to 3 MHz | one section, repeated, 0.2 ms at 80 MS/s | 4.9 kHz | no |
| 3 MHz to 3 GHz | sequential sections of 20 MHz, 0.2 ms each at 80 MS/s | 78 kHz | no |

**Bottleneck:** at 80 MS/s, an SRAM bank of 64 kB is full after 0.2 ms, and full-speed USB (12 Mbit/s) cannot carry the rate. The
firmware therefore either decimates to 100 kS/s and streams without gaps, or computes the FFT on the chip and transfers bin levels
only.

**Consequences** (sequence of a sweep: [src/README.md](src/README.md#wide-view)):

- **Duty cycle below 2%.** Bursts between two captures are not detected. Absence from the display does not prove absence of a signal.
- **A waterfall line is not a snapshot.** A span of 100 MHz consists of 5 sections within approx. 60 ms. 1800 to 2934 MHz takes
  approx. 4 s with 6 passes.
- **Section boundaries.** Adjacent sections are captured at different times. A burst that spans a boundary can appear truncated.
  Thin lines mark the boundaries.
- **No demodulation during a sweep.** Selecting a signal returns to continuous reception.
- **Spurious response rejection costs time.** At 351-492 MHz and in the unverified ranges, each section is captured with up to five
  LO settings, and the minimum is kept.

802.11 frames use separate paths: the chip's own baseband at 2.4 GHz, captures of 0.2 ms at 5 GHz, see
[Reception at 5 GHz](#reception-at-5-ghz).

## Principle of operation

<div align="center">
<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/chip.png"><img src="docs/chip.png" width="100%" alt="Block diagram: antenna, LNA, quadrature mixer, low-pass filters, ADCs, capture unit, two SRAM banks, CPU, USB; crystal, PLL and LO divider"></a>

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/decimation.png"><img src="docs/decimation.png" width="100%" alt="Schematic of the decimation chain: 80 MS/s at the ADCs, 16 MS/s after capture, then 1 MS/s, 500 kS/s and 100 kS/s over USB; 48 kS/s audio on the host"></a>

<sub><b>Top:</b> receiver. <b>Bottom:</b> decimation chain from 80 MS/s to 100 kS/s. &darr;N keeps one of N samples.</sub>

</div>

1. **Bring-up:** Espressif's PHY library powers and calibrates the receiver.
2. **Tuning:** the software permits PLL settings from 2080 to 2930 MHz. The 351-363 MHz extension uses the 1/6 LO ratio; 351.2 MHz
   requires about 2083.35 MHz PLL during continuous reception with the default +25 kHz LO offset. This lower PLL setting is experimental
   in this project. Other examples: 5/6 yields 1800 MHz, **1/6 yields 446 MHz**, **11/6 yields 5190 MHz**.
3. **Capture:** an undocumented capture unit writes I/Q samples to SRAM at 16 MS/s, in two alternating banks.
4. **Decimation:** fs/4 shift, filtering and decimation to 100 kS/s, in 10 CPU cycles per input sample.
5. **Demodulation:** channel filter, demodulator and decoders on the host.

The critical register write, with the PLL already locked:

```c
r = rom_chip_i2c_readReg(0x62, 1, 16);
rom_chip_i2c_writeReg(0x62, 1, 16, r | 8);   /* LO ratio 5/6 instead of 6/6, with responses at 1/6 and 11/6 */
```

The complete tuning routine is in the [technical report](https://kbeckmann.github.io/esp32-multiband-sdr/docs/findings.html#lo)
and in [`radio.c`](src/firmware/main/radio.c).

### Verification at 446 MHz

<div align="center">

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/plot-446.png"><img src="docs/plot-446.png" width="49%" alt="Divider bit set: six transmissions above the noise floor"></a>&nbsp;
<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/plot-446-off.png"><img src="docs/plot-446-off.png" width="49%" alt="Divider bit clear: noise only"></a>

<sub>Six transmissions of a handheld transceiver (green). <b>Left:</b> divider bit set, 6 of 6 detected.
<b>Right:</b> divider bit clear, none detected. Measured.</sub>

</div>

### Reception at 5 GHz

The ESP32-C6 has no 5 GHz radio. The PLL ends at approx. 2930 MHz, and the 802.11 baseband supports 2.4 GHz only. Reception relies
on harmonic mixing:

1. With the divider bit set, the mixer is driven by two square-wave clocks, at 4/6 and 1/6 of the PLL frequency.
2. The third harmonic of the first clock is 12/6. Combined with the second clock, it yields 12/6 - 1/6 = **11/6**.
3. With the PLL at 2831 MHz, 11/6 is **5190 MHz**, between channels 36 and 40. The spectrum is inverted and corrected in software.
4. The capture unit records 0.2 ms at 80 MS/s, approx. 12 times per second. A software OFDM receiver on the host performs
   synchronization, channel estimation, demodulation, error correction and the FCS check.
5. Control frames are transmitted as duplicates on adjacent 20 MHz channels. Three duplicates fit into the capture bandwidth.
   Combining them raises the SNR.

Conversion loss at 11/6 is high, and the antenna is not designed for 5 GHz: the transmitter must be close to the board. SNR for a
phone next to the board: 16 to 20 dB after combining. Control frames are decoded completely, data frames up to the PHY header.
Supported: channels 36 to 44 and 52 to 60.

<div align="center">

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/packets-5ghz.png"><img src="docs/packets-5ghz.png" width="100%" alt="List of Wi-Fi frames received at 5 GHz: block acks, RTS and headers of data frames; one block ack with parsed fields"></a>

<sub><b>802.11 frames at 5 GHz</b> from a phone next to the board. Measured; most of each address is masked.</sub>

</div>

The clock scheme is inferred. It matches all measured ratios, but the circuit is not documented.

### LO harmonics

<div align="center">

<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/plot-overtones.png"><img src="docs/plot-overtones.png" width="49%" alt="3D bars: calculated strength of each harmonic pair"></a>&nbsp;
<a href="https://github.com/kbeckmann/esp32-multiband-sdr/raw/main/docs/plot-crystal.png"><img src="docs/plot-crystal.png" width="49%" alt="3D plot: crystal harmonics moving with the PLL frequency"></a>

<sub><b>Left:</b> each harmonic pair yields a receive frequency (calculated). <b>Right:</b> crystal harmonics move through the baseband as
the PLL is stepped; the slope identifies the LO ratio (measured).</sub>

</div>

The **[technical report](https://kbeckmann.github.io/esp32-multiband-sdr/docs/findings.html)** contains interactive
plots, the tuning code, a register map and the measurements.

## Limitations

- **Receive only:** transmission is not implemented. It is untested, not recommended and not endorsed.
- **Bandwidth:** 100 kHz, sufficient for voice and narrowband data. Wider signals can be displayed but not demodulated. 802.11
  frames use separate paths.
- **Sensitivity:** the antenna is designed for 2.4 GHz. At 446 MHz, only nearby transmitters should be expected; the test
  transmitter was at approx. 1 m.
- **Spurious responses:** all harmonic products are active at the same time. Strong signals, such as cellular downlinks, appear in
  the weaker ranges. The scanner suppresses most of them.
- **Tolerances:** all measurements were made on a single board. Range limits may differ on others.
- **Legal:** regulations on radio reception, and on the use of received content, differ between countries. Users are responsible
  for compliance.

## License

This project is licensed under the GNU General Public License, version 3. The full text is in [LICENSE](LICENSE).
The software is provided without warranty of any kind.

Third-party material:

| Component | License |
|---|---|
| Badges by [Shields.io](https://github.com/badges/shields) | [MIT](docs/badges/LICENSE-MIT) |
| Badge by [ai-slop-badge](https://github.com/narusenia/ai-slop-badge) | public domain |
| [mbelib-neo](https://github.com/arancormonk/mbelib-neo), optional, not included | GPL-2.0 or later; see its [patent notice](https://github.com/arancormonk/mbelib-neo/blob/main/legal/patents.md) |

## Acknowledgments

Built using the knowledge unlocked by [esp-sdr](https://github.com/ESPARGOS/esp-sdr) and [eSpDR](https://github.com/h0m3us3r/eSpDR):

- **esp-sdr** found the capture unit and documented its registers. The register values, the
  start sequence and most of the PHY library calls used here come from it. The code is an independent implementation.
- **eSpDR** found the divider bit and the 5/6 ratio, on which most of the unlocked ranges depend.

The band plan is compiled from the [IARU Region 1](https://www.iaru-r1.org/) band plans, the Swedish frequency plan and the
[JE9PEL satellite list](https://www.ne.jp/asahi/hamradio/je9pel/satslist.htm).

Created by Konrad Beckmann with some LLM assistance.
