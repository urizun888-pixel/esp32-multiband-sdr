/* SPDX-License-Identifier: GPL-3.0-only */
/*
 * Tuning ranges and LO ratios. Used by the firmware and by the host program.
 *
 * The original validated PLL range was 2150 to 2930 MHz. The experimental
 * 351-363 MHz extension lowers the software limit to 2080 MHz. At 351.2 MHz,
 * continuous reception uses about 2083.35 MHz PLL with the default +25 kHz
 * LO offset. The exact low-band conversion remains unverified on this project
 * and must be checked on the target board.
 *
 * The LO at the mixer is the PLL frequency times n/6. Internally, a clock
 * V = 4/6 is combined with a divided clock q,
 * which is 1/6 (divider bit 1) or 2/6 (divider bit 0). Both are square waves in
 * quadrature, with harmonics of the signed orders 1, -3, 5, -7, 9 ... This
 * results in
 *
 *	n = 4 a + b	with divider bit 1
 *	n = 4 a + 2 b	with divider bit 0
 *
 * for a and b from this sequence. For negative n, the spectrum is inverted.
 *
 * Verified with external signals: 5 and 6 (main ratios), 1, and -11 (802.11 at
 * 5 GHz). Detected with harmonics of the on-board crystal only: -2 and -7. The
 * others are calculated. Higher ratios exist, but the antenna and the LNA are
 * designed for 2.4 GHz.
 */
#ifndef _TUNING_H
#define _TUNING_H

#include <stdbool.h>

#ifndef ARRAY_SIZE
#define ARRAY_SIZE(a) (sizeof(a) / sizeof((a)[0]))
#endif

/* PLL limits, kHz. */
#define PLL_MIN 2080000
#define PLL_MAX 2930000

/* Width of a sweep section, MHz. */
#define HOP 20

/*
 * Narrow segments are measured with the LO below and above them. The second
 * measurement is offset by this number of bins. Otherwise, crystal harmonics
 * received through another LO ratio can appear at the same position in both.
 */
#define ZOOM_SHIFT 20

/**
 * struct range - part of the spectrum covered by one LO ratio
 * @min: lowest frequency, MHz
 * @max: highest frequency, MHz
 * @hops: sweep sections required to cover the range
 * @n: LO ratio in sixths of the PLL frequency, negative: spectrally inverted
 * @divider: LO divider bit required for @n
 * @proven: 1 if reception of external signals is verified, 0 if not
 */
struct range {
	short min;
	short max;
	short hops;
	signed char n;
	bool divider;
	signed char proven;
};

static const struct range ranges[] = {
	{ 351, 363, 1, 1, true, 0 },
	{ 363, 492, 7, 1, true, 1 },
	{ 713, 972, 13, -2, false, 0 },
	{ 1071, 1461, 20, -3, true, 0 },
	{ 1800, 2206, 21, 5, true, 1 },
	{ 2206, 2934, 37, 6, false, 1 },
	{ 2934, 3414, 24, -7, true, 0 },
	{ 3414, 4399, 50, 9, true, 0 },
	{ 4399, 4879, 24, -10, false, 0 },
	{ 4879, 5367, 25, -11, true, 1 },
	{ 5367, 6347, 49, 13, true, 0 },
	{ 6347, 6832, 25, 14, false, 0 },
	{ 6832, 7321, 25, -15, true, 0 },
};

/* Signed, because range indices count down to -1 for "none". */
#define RANGES ((int)ARRAY_SIZE(ranges))

/* Sum of @hops of all ranges. */
#define HOPS 321

/* Highest frequency that can be entered, kHz. */
#define DIAL_MAX 7321000

#endif /* _TUNING_H */
